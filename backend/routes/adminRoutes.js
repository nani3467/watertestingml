const express = require('express');
const router = express.Router();
const multer = require('multer');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');
const Storage = require('../services/storage');
const MlService = require('../services/mlService');

const upload = multer({ dest: path.join(__dirname, '..', 'uploads') });

// POST /api/admin/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if ((username === 'admin' || username === 'wateradmin') && (password === 'admin' || password === 'admin123' || password === 'wateradmin')) {
    return res.json({
      success: true,
      token: 'jwt_admin_water_intel_token_2026',
      user: { name: 'System Administrator', role: 'admin' }
    });
  }
  return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
});

// POST /api/admin/upload-excel - Instant batch dataset importer
router.post('/upload-excel', (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, error: `File upload error: ${err.message}` });
    }
    next();
  });
}, async (req, res) => {
  const uploadedFile = req.file || (req.files && req.files[0]);
  if (!uploadedFile) {
    return res.status(400).json({
      success: false,
      error: 'No dataset file uploaded. In Postman, select Body -> form-data and attach your file with key "dataset" (or "file" / "excel").'
    });
  }

  try {
    const filePath = uploadedFile.path;
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (!sheetData || sheetData.length === 0) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return res.status(400).json({ success: false, error: 'Uploaded file contains no records' });
    }

    const processedVillages = [];

    for (const row of sheetData) {
      const district = String(row.District || row.district || row.DISTRICT || 'Tirupati').trim();
      const mandal = String(row.Mandal || row.mandal || row.MANDAL || 'Renigunta').trim();
      const village = String(row['Village Name'] || row.Village || row.village || row.VILLAGE || '').trim();

      if (!village) continue;

      const ph = Number(row.pH || row.ph || row.PH || 7.0);
      const tds = Number(row.TDS || row.tds || row.TDS_mg_L || 300);
      const turb = Number(row.Turbidity || row.turbidity || row.TURBIDITY || 1.0);
      const fl = Number(row.Fluoride || row.fluoride || row.FLUORIDE || 0.6);
      const nit = Number(row.Nitrate || row.nitrate || row.NITRATE || 15.0);
      const iron = Number(row.Iron || row.iron || row.IRON || 0.1);
      const hard = Number(row.Hardness || row.hardness || row.HARDNESS || 150.0);
      const chlo = Number(row.Chloride || row.chloride || row.CHLORIDE || 100.0);
      
      const bactRaw = row.Bacteria || row.bacteria || row.BACTERIA || 'Absent';
      const numBacteria = (bactRaw === 1 || String(bactRaw).toLowerCase() === 'present' || String(bactRaw).toLowerCase() === 'true') ? 1 : 0;

      // In-memory instant prediction computation
      const pred = MlService.predictFallback({
        pH: ph, TDS: tds, Turbidity: turb, Fluoride: fl, Nitrate: nit, Iron: iron, Hardness: hard, Chloride: chlo, Bacteria: numBacteria
      });

      const isSafe = (row['Water Quality Status'] && String(row['Water Quality Status']).toLowerCase() === 'safe') || (pred.status === 'Safe');

      processedVillages.push({
        District: district,
        Mandal: mandal,
        Village: village,
        pH: ph, TDS: tds, Turbidity: turb, Fluoride: fl, Nitrate: nit, Iron: iron, Hardness: hard, Chloride: chlo, Bacteria: numBacteria,
        WaterQualityStatus: isSafe ? 'Safe' : 'Unsafe',
        drinkable: isSafe ? 'Drinkable' : 'Not Drinkable',
        safeProbability: pred.safeProbability,
        unsafeProbability: pred.unsafeProbability,
        waterQualityScore: pred.waterQualityScore,
        safetyScore: pred.waterQualityScore,
        confidence: pred.safeProbability,
        reasons: pred.reasons || [],
        recommendation: pred.recommendation || '',
        aiInsights: pred.aiInsights || ''
      });
    }

    // Clean up uploaded temp file
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    if (processedVillages.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid village records found in uploaded file. Please verify columns: District, Mandal, Village, pH, TDS, Turbidity, Fluoride, Nitrate, Iron, Hardness, Chloride, Bacteria.'
      });
    }

    // Save/Update records in database
    const updatedList = await Storage.bulkUpsertVillages(processedVillages);

    res.json({
      success: true,
      message: `Successfully imported ${processedVillages.length} village records!`,
      importedCount: processedVillages.length,
      totalCount: updatedList.length
    });

    // Schedule background ML retrain after response is sent
    setTimeout(() => {
      MlService.retrainModel().catch(err => console.error('Background retrain error:', err));
    }, 1000);

  } catch (err) {
    if (uploadedFile && fs.existsSync(uploadedFile.path)) fs.unlinkSync(uploadedFile.path);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/admin/retrain - Trigger ML retraining manually
router.post('/retrain', async (req, res) => {
  try {
    const result = await MlService.retrainModel();
    res.json({ success: true, message: 'Calibrated ML model retrained successfully', metrics: MlService.getModelMetrics() });
  } catch (err) {
    res.status(500).json({ success: false, error: 'ML retraining failed: ' + err.message });
  }
});

module.exports = router;
