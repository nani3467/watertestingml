const express = require('express');
const router = express.Router();
const MlService = require('../services/mlService');

// POST /api/predict - Real-time ML Prediction Endpoint
router.post('/', async (req, res) => {
  try {
    const { pH, TDS, Turbidity, Fluoride, Nitrate, Iron, Hardness, Chloride, Bacteria } = req.body;

    if (pH === undefined || TDS === undefined || Turbidity === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters (pH, TDS, Turbidity, Fluoride, Nitrate, Iron, Hardness, Chloride, Bacteria)'
      });
    }

    const numBacteria = (Bacteria === 1 || String(Bacteria).toLowerCase() === 'present' || String(Bacteria).toLowerCase() === 'true') ? 1 : 0;
    const params = {
      pH: Number(pH),
      TDS: Number(TDS),
      Turbidity: Number(Turbidity),
      Fluoride: Number(Fluoride || 0.5),
      Nitrate: Number(Nitrate || 10.0),
      Iron: Number(Iron || 0.1),
      Hardness: Number(Hardness || 150.0),
      Chloride: Number(Chloride || 100.0),
      Bacteria: numBacteria
    };

    const prediction = await MlService.predict(params);

    res.json({
      success: true,
      data: prediction
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
