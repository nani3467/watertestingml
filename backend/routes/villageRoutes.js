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
    const body = req.body;

    // Support array of village objects in JSON body
    if (Array.isArray(body)) {
      const processedVillages = [];
      for (const item of body) {
        const d = String(item.District || item.district || '').trim();
        const m = String(item.Mandal || item.mandal || '').trim();
        const v = String(item.Village || item.village || '').trim();
        if (!d || !m || !v) continue;

        const numBacteria = (item.Bacteria === 1 || String(item.Bacteria).toLowerCase() === 'present' || String(item.Bacteria).toLowerCase() === 'true') ? 1 : 0;
        const params = {
          pH: Number(item.pH || 7.0), TDS: Number(item.TDS || 300), Turbidity: Number(item.Turbidity || 1.0),
          Fluoride: Number(item.Fluoride || 0.6), Nitrate: Number(item.Nitrate || 15.0), Iron: Number(item.Iron || 0.1),
          Hardness: Number(item.Hardness || 150), Chloride: Number(item.Chloride || 100), Bacteria: numBacteria
        };
        const pred = MlService.predictFallback(params);
        processedVillages.push({
          District: d, Mandal: m, Village: v,
          ...params,
          WaterQualityStatus: pred.status,
          drinkable: pred.drinkable,
          safetyScore: pred.waterQualityScore,
          waterQualityScore: pred.waterQualityScore,
          safeProbability: pred.safeProbability,
          unsafeProbability: pred.unsafeProbability,
          confidence: pred.safeProbability,
          reasons: pred.reasons,
          recommendation: pred.recommendation,
          aiInsights: pred.aiInsights
        });
      }
      if (processedVillages.length === 0) {
        return res.status(400).json({ success: false, error: 'No valid village objects found. Required fields: District, Mandal, Village.' });
      }
      const updatedList = await Storage.bulkUpsertVillages(processedVillages);
      return res.status(201).json({
        success: true,
        message: `Successfully created/updated ${processedVillages.length} village records`,
        count: processedVillages.length,
        totalCount: updatedList.length
      });
    }

    // Support single village object
    const { District, Mandal, Village, pH, TDS, Turbidity, Fluoride, Nitrate, Iron, Hardness, Chloride, Bacteria } = req.body;

    const d = String(District || '').trim();
    const m = String(Mandal || '').trim();
    const v = String(Village || '').trim();

    if (!d || !m || !v) {
      return res.status(400).json({ success: false, error: 'District, Mandal, and Village are required fields.' });
    }

    const numBacteria = (Bacteria === 1 || String(Bacteria).toLowerCase() === 'present' || String(Bacteria).toLowerCase() === 'true') ? 1 : 0;
    const params = {
      pH: Number(pH || 7.0), TDS: Number(TDS || 300), Turbidity: Number(Turbidity || 1.0),
      Fluoride: Number(Fluoride || 0.6), Nitrate: Number(Nitrate || 15.0), Iron: Number(Iron || 0.1),
      Hardness: Number(Hardness || 150), Chloride: Number(Chloride || 100), Bacteria: numBacteria
    };

    // Run ML prediction
    const prediction = await MlService.predict(params);

    const fullRecord = {
      District: d,
      Mandal: m,
      Village: v,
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
    return res.status(201).json({
      success: true,
      message: 'Village record saved successfully',
      data: { ...saved, ...prediction }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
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
