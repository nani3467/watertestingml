const express = require('express');
const router = express.Router();
const Storage = require('../services/storage');
const MlService = require('../services/mlService');

router.get('/', async (req, res) => {
  try {
    const villages = await Storage.getAllVillages();

    const totalVillages = villages.length;
    let safeCount = 0;
    let unsafeCount = 0;
    let scoreSum = 0;

    const districtMap = {};
    const mandalMap = {};

    villages.forEach(v => {
      const isSafe = (v.WaterQualityStatus && v.WaterQualityStatus.toLowerCase() === 'safe') ||
                     (v.drinkable && v.drinkable.toLowerCase() === 'drinkable');
      if (isSafe) safeCount++;
      else unsafeCount++;

      const score = Number(v.safetyScore || (isSafe ? 85 : 42));
      scoreSum += score;

      // District stats
      const d = v.District || 'Tirupati';
      if (!districtMap[d]) {
        districtMap[d] = { district: d, total: 0, safe: 0, unsafe: 0, scoreSum: 0 };
      }
      districtMap[d].total++;
      if (isSafe) districtMap[d].safe++;
      else districtMap[d].unsafe++;
      districtMap[d].scoreSum += score;

      // Mandal stats
      const mKey = `${d} - ${v.Mandal || 'Unknown'}`;
      if (!mandalMap[mKey]) {
        mandalMap[mKey] = { mandal: v.Mandal || 'Unknown', district: d, total: 0, safe: 0, unsafe: 0, scoreSum: 0 };
      }
      mandalMap[mKey].total++;
      if (isSafe) mandalMap[mKey].safe++;
      else mandalMap[mKey].unsafe++;
      mandalMap[mKey].scoreSum += score;
    });

    const avgScore = totalVillages > 0 ? Number((scoreSum / totalVillages).toFixed(1)) : 0;

    const districtStats = Object.values(districtMap).map(item => ({
      district: item.district,
      total: item.total,
      safe: item.safe,
      unsafe: item.unsafe,
      avgScore: Number((item.scoreSum / item.total).toFixed(1)),
      safetyPercentage: Number(((item.safe / item.total) * 100).toFixed(1))
    }));

    const mandalStats = Object.values(mandalMap).map(item => ({
      mandal: item.mandal,
      district: item.district,
      total: item.total,
      safe: item.safe,
      unsafe: item.unsafe,
      avgScore: Number((item.scoreSum / item.total).toFixed(1)),
      safetyPercentage: Number(((item.safe / item.total) * 100).toFixed(1))
    }));

    const mlMetrics = MlService.getModelMetrics();

    res.json({
      success: true,
      summary: {
        totalVillages,
        safeVillages: safeCount,
        unsafeVillages: unsafeCount,
        safePercentage: totalVillages > 0 ? Number(((safeCount / totalVillages) * 100).toFixed(1)) : 0,
        unsafePercentage: totalVillages > 0 ? Number(((unsafeCount / totalVillages) * 100).toFixed(1)) : 0,
        averageWaterQualityScore: avgScore
      },
      districtStats,
      mandalStats,
      mlMetrics
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
