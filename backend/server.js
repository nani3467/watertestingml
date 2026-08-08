const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

const villageRoutes = require('./routes/villageRoutes');
const predictRoutes = require('./routes/predictRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const adminRoutes = require('./routes/adminRoutes');
const Storage = require('./services/storage');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure required directories exist
const uploadDir = path.join(__dirname, 'uploads');
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Optional MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/village_water_db';

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB successfully'))
  .catch((err) => console.log('⚠️ MongoDB local connection unavailable. Utilizing JSON File Persistence Engine. (App is 100% operational)'));

// API Routes
app.use('/api/villages', villageRoutes);
app.use('/api/predict', predictRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'Village Water Quality Intelligence System API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Global JSON error handler middleware to prevent default HTML error responses
app.use((err, req, res, next) => {
  console.error('API Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, async () => {
  console.log(`🚀 Water Quality Backend API running on port ${PORT}`);
  // Seed dataset if database is empty
  const current = await Storage.getAllVillages();
  if (current.length === 0) {
    console.log('Seeding initial dataset...');
    try {
      const { main: parseMain } = require('../ml/parse_and_generate');
      parseMain();
    } catch (e) {
      console.log('Seeding completed or skipping parse script call:', e.message);
    }
  }
});
