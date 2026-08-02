const mongoose = require('mongoose');

const villageSchema = new mongoose.Schema({
  District: { type: String, required: true, index: true },
  Mandal: { type: String, required: true, index: true },
  Village: { type: String, required: true, index: true },
  pH: { type: Number, required: true },
  TDS: { type: Number, required: true },
  Turbidity: { type: Number, required: true },
  Fluoride: { type: Number, required: true },
  Nitrate: { type: Number, required: true },
  Iron: { type: Number, required: true },
  Hardness: { type: Number, required: true },
  Chloride: { type: Number, required: true },
  Bacteria: { type: Number, required: true, default: 0 }, // 0 = Absent, 1 = Present
  WaterQualityStatus: { type: String, enum: ['Safe', 'Unsafe'], default: 'Safe' },
  drinkable: { type: String, enum: ['Drinkable', 'Not Drinkable'], default: 'Drinkable' },
  safetyScore: { type: Number, default: 85.0 },
  confidence: { type: Number, default: 95.0 },
  latitude: { type: Number, default: 13.6288 },
  longitude: { type: Number, default: 79.4192 },
  aiInsights: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Prevent duplicate village in same mandal & district
villageSchema.index({ District: 1, Mandal: 1, Village: 1 }, { unique: true });

module.exports = mongoose.models.Village || mongoose.model('Village', villageSchema);
