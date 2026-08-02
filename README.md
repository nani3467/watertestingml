# 💧 Village Water Quality Intelligence System

A state-of-the-art, government-grade AI-powered web application for monitoring village water quality, predicting drinkability using Machine Learning (Random Forest & model comparison), visualizing spatial water safety parameters via Leaflet interactive maps, and providing administrative oversight.

---

## 🌟 Key Features

1. **AI Water Quality & Drinkability Prediction**:
   - Random Forest Classifier trained on WHO & BIS IS 10500 drinking water parameters.
   - Calculates **Water Safety Score (0 - 100%)**, Drinkable / Not Drinkable status, and prediction confidence (e.g. 96.4%).
   - Model comparison metrics against Gradient Boosting (XGBoost) and Logistic Regression.

2. **Home Page & Location Hierarchy**:
   - Modern glassmorphism UI with ocean-blue and cyan theme.
   - Cascading dropdowns: **District → Mandal → Village**.
   - Real-time search with instant auto-suggestions.

3. **Existing Village Report**:
   - Detailed health metrics for 9 parameters: `pH`, `TDS`, `Turbidity`, `Fluoride`, `Nitrate`, `Iron`, `Hardness`, `Chloride`, `Bacteria`.
   - SVG Water Quality Gauge and Radial Safety Percentage Circle.
   - Recharts Parameter Comparison Chart against WHO permissible limits.
   - Color-coded Safe vs. Elevated Risk parameter breakdown.
   - Dynamic natural language AI Insights generation.
   - **Export Report as Official PDF** & JSON data download.

4. **New Village Registration Flow**:
   - Interactive form to input parameters for missing or unindexed villages.
   - Real-time ML Prediction button + **Save Village Data** button to persist records to the central database permanently.

5. **Analytics Dashboard**:
   - Total, Safe, and Unsafe village counters and regional compliance percentage.
   - District-wise and Mandal-wise bar charts and donut charts.
   - ML model evaluation metrics (Accuracy, Precision, Recall, F1-Score) and Random Forest feature importances.

6. **Interactive Leaflet GIS Map**:
   - Color-coded markers: **Green (Safe)**, **Yellow (Moderate)**, and **Red (Unsafe)**.
   - Interactive popups with full water report modal inspection.

7. **Admin Panel**:
   - Secure Admin Login (`username: admin`, `password: admin`).
   - Excel dataset drag-and-drop file uploader (`.xlsx`, `.xls`, `.csv`).
   - Manual trigger to retrain ML models.
   - Full CRUD table (Search, Edit parameters, Delete village records).

---

## 📁 Project Folder Structure

```
watercsp/
├── frontend/                  # React + Vite + Tailwind CSS + Recharts + Leaflet
│   ├── src/
│   │   ├── components/        # Navbar, Footer, WaterGauge, SafetyCircle, ParameterCard, AiInsights, ReportModal
│   │   ├── pages/             # HomePage, VillageReportPage, NewVillagePage, AnalyticsPage, MapViewPage, AdminPage
│   │   ├── App.jsx            # Main router
│   │   ├── main.jsx           # Entry point
│   │   └── index.css          # Glassmorphism & custom styling
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── backend/                   # Node.js + Express REST API
│   ├── data/                  # villages.json (disk fallback persistence)
│   ├── models/                # Village.js (Mongoose schema)
│   ├── routes/                # villageRoutes, predictRoutes, analyticsRoutes, adminRoutes
│   ├── services/              # storage.js, mlService.js
│   ├── server.js              # Express server
│   └── package.json
├── ml/                        # Machine Learning Python Engine
│   ├── dataset_raw.txt        # Raw Indian village dataset
│   ├── parse_and_generate.py  # Dataset generator (Excel & CSV)
│   ├── train_model.py         # Trains Random Forest, Gradient Boosting & Logistic Regression
│   ├── predict.py             # Inference script returning predictions & AI insights
│   ├── water_quality_dataset.xlsx  # Generated Excel dataset
│   ├── water_model.joblib     # Saved ML model bundle
│   └── model_metrics.json     # Saved evaluation metrics
└── README.md                  # System Documentation
```

---

## 🚀 Setup & Execution Instructions

### Prerequisites
- **Node.js**: v18+ (tested on Node v24)
- **Python**: v3.9+ (tested on Python 3.11) with packages: `scikit-learn`, `pandas`, `numpy`, `openpyxl`, `joblib`

### 1. Train Machine Learning Model & Generate Dataset
```bash
# In the project root directory
python ml/parse_and_generate.py
python ml/train_model.py
```

### 2. Start Backend API
```bash
cd backend
npm install
npm start
```
The backend server runs on `http://localhost:5000`.

### 3. Start Frontend Development Server
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your web browser.

---

## 📊 Dataset Schema & Water Standards

| Parameter | Unit | WHO / BIS IS 10500 Safe Limit | Description |
|---|---|---|---|
| **pH** | - | 6.5 - 8.5 | Acidity / Alkalinity level |
| **TDS** | mg/L | ≤ 500 | Total Dissolved Solids |
| **Turbidity** | NTU | ≤ 5.0 | Water Clarity |
| **Fluoride** | mg/L | ≤ 1.5 | Mineral Content |
| **Nitrate** | mg/L | ≤ 45.0 | Agricultural Runoff |
| **Iron** | mg/L | ≤ 0.3 | Metallic Content |
| **Hardness** | mg/L | ≤ 300.0 | Calcium & Magnesium |
| **Chloride** | mg/L | ≤ 250.0 | Salinity Level |
| **Bacteria** | Presence | Absent (0) | Coliform Contamination |

---

## 🛡️ Admin Panel Credentials
- **Username**: `admin`
- **Password**: `admin`
