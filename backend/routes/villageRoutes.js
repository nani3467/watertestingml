const express = require('express');
const router = express.Router();
const Storage = require('../services/storage');
const MlService = require('../services/mlService');

// GET /api/villages/locations - returns cascading hierarchy of districts, mandals, and villages
router.get('/locations', async (req, res) => {
  try {
    const list = await Storage.getAllVillages();
    const hierarchy = {};

    list.forEach(item => {
      const d = item.District;
      const m = item.Mandal;
      const v = item.Village;

      if (!hierarchy[d]) hierarchy[d] = {};
      if (!hierarchy[d][m]) hierarchy[d][m] = [];
      if (!hierarchy[d][m].includes(v)) hierarchy[d][m].push(v);
    });

    res.json({ success: true, hierarchy });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/villages/by-name - search by district, mandal, village
router.get('/by-name', async (req, res) => {
  try {
    const { district, mandal, village } = req.query;
    if (!district || !mandal || !village) {
      return res.status(400).json({ success: false, error: 'District, Mandal, and Village query params required' });
    }

    const record = await Storage.findVillageByName(district, mandal, village);
    if (!record) {
      return res.status(404).json({ success: false, found: false, message: 'Village record not found' });
    }

    // Run prediction to get fresh calibrated scores & breakdown
    const prediction = await MlService.predict({
      pH: record.pH, TDS: record.TDS, Turbidity: record.Turbidity,
      Fluoride: record.Fluoride, Nitrate: record.Nitrate, Iron: record.Iron,
      Hardness: record.Hardness, Chloride: record.Chloride, Bacteria: record.Bacteria
    });

    res.json({
      success: true,
      found: true,
      data: {
        ...record,
        ...prediction
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/villages - list all villages with optional search, district, mandal filtering
router.get('/', async (req, res) => {
  try {
    const { search, district, mandal, status } = req.query;
    let list = await Storage.getAllVillages();

    if (district) {
      list = list.filter(v => v.District.toLowerCase() === district.toLowerCase());
    }
    if (mandal) {
      list = list.filter(v => v.Mandal.toLowerCase() === mandal.toLowerCase());
    }
    if (status) {
      list = list.filter(v =>
        (v.WaterQualityStatus && v.WaterQualityStatus.toLowerCase() === status.toLowerCase()) ||
        (v.drinkable && v.drinkable.toLowerCase() === status.toLowerCase())
      );
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(v =>
        v.Village.toLowerCase().includes(q) ||
        v.Mandal.toLowerCase().includes(q) ||
        v.District.toLowerCase().includes(q)
      );
    }

    res.json({ success: true, count: list.length, data: list });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/villages/:id
router.get('/:id', async (req, res) => {
  try {
    const record = await Storage.getVillageById(req.params.id);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Village not found' });
    }

    const prediction = await MlService.predict({
      pH: record.pH, TDS: record.TDS, Turbidity: record.Turbidity,
      Fluoride: record.Fluoride, Nitrate: record.Nitrate, Iron: record.Iron,
      Hardness: record.Hardness, Chloride: record.Chloride, Bacteria: record.Bacteria
    });

    res.json({ success: true, data: { ...record, ...prediction } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/villages - Add or Update village record
router.post('/', async (req, res) => {
  try {
    const { District, Mandal, Village, pH, TDS, Turbidity, Fluoride, Nitrate, Iron, Hardness, Chloride, Bacteria } = req.body;

    if (!District || !Mandal || !Village) {
      return res.status(400).json({ success: false, error: 'District, Mandal, and Village are required fields.' });
    }

    const numBacteria = (Bacteria === 1 || String(Bacteria).toLowerCase() === 'present' || String(Bacteria).toLowerCase() === 'true') ? 1 : 0;
    const params = {
      pH: Number(pH), TDS: Number(TDS), Turbidity: Number(Turbidity),
      Fluoride: Number(Fluoride), Nitrate: Number(Nitrate), Iron: Number(Iron),
      Hardness: Number(Hardness), Chloride: Number(Chloride), Bacteria: numBacteria
    };

    // Run ML prediction
    const prediction = await MlService.predict(params);

    const fullRecord = {
      District: District.trim(),
      Mandal: Mandal.trim(),
      Village: Village.trim(),
      ...params,
      WaterQualityStatus: prediction.status,
      drinkable: prediction.drinkable,
      safetyScore: prediction.waterQualityScore,
      waterQualityScore: prediction.waterQualityScore,
      safeProbability: prediction.safeProbability,
      unsafeProbability: prediction.unsafeProbability,
      confidence: prediction.safeProbability,
      reasons: prediction.reasons,
      recommendation: prediction.recommendation,
      aiInsights: prediction.aiInsights
    };

    const saved = await Storage.saveOrUpdateVillage(fullRecord);
    res.status(201).json({
      success: true,
      message: 'Village record saved successfully',
      data: { ...saved, ...prediction }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/villages/:id - Update existing village
router.put('/:id', async (req, res) => {
  try {
    const existing = await Storage.getVillageById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Village record not found' });
    }

    const merged = { ...existing, ...req.body };
    const numBacteria = (merged.Bacteria === 1 || String(merged.Bacteria).toLowerCase() === 'present') ? 1 : 0;
    
    const params = {
      pH: Number(merged.pH), TDS: Number(merged.TDS), Turbidity: Number(merged.Turbidity),
      Fluoride: Number(merged.Fluoride), Nitrate: Number(merged.Nitrate), Iron: Number(merged.Iron),
      Hardness: Number(merged.Hardness), Chloride: Number(merged.Chloride), Bacteria: numBacteria
    };

    const prediction = await MlService.predict(params);
    const updatedRecord = {
      ...merged,
      ...params,
      WaterQualityStatus: prediction.status,
      drinkable: prediction.drinkable,
      safetyScore: prediction.waterQualityScore,
      waterQualityScore: prediction.waterQualityScore,
      safeProbability: prediction.safeProbability,
      unsafeProbability: prediction.unsafeProbability,
      confidence: prediction.safeProbability,
      reasons: prediction.reasons,
      recommendation: prediction.recommendation,
      aiInsights: prediction.aiInsights
    };

    const saved = await Storage.saveOrUpdateVillage(updatedRecord);
    res.json({ success: true, message: 'Village updated successfully', data: { ...saved, ...prediction } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/villages/:id
router.delete('/:id', async (req, res) => {
  try {
    const success = await Storage.deleteVillage(req.params.id);
    if (!success) {
      return res.status(404).json({ success: false, message: 'Village not found' });
    }
    res.json({ success: true, message: 'Village record deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
