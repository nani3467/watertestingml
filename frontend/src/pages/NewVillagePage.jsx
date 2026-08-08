import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { PlusCircle, Sparkles, Save, Activity, CheckCircle2, AlertTriangle, ShieldCheck, Check, AlertCircle } from 'lucide-react';
import WaterGauge from '../components/WaterGauge';
import AiInsightsBox from '../components/AiInsightsBox';

import API_BASE_URL from '../config/api';

export default function NewVillagePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    District: searchParams.get('district') || 'Tirupati',
    Mandal: searchParams.get('mandal') || 'Renigunta',
    Village: searchParams.get('village') || '',
    pH: 7.2,
    TDS: 320,
    Turbidity: 1.5,
    Fluoride: 0.6,
    Nitrate: 15.0,
    Iron: 0.1,
    Hardness: 160,
    Chloride: 100,
    Bacteria: 'Absent'
  });

  const [predictionResult, setPredictionResult] = useState(null);
  const [predicting, setPredicting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleInputChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
    setSaveSuccess(false);
  };

  const handlePredict = async (e) => {
    if (e) e.preventDefault();
    setPredicting(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          pH: Number(formData.pH),
          TDS: Number(formData.TDS),
          Turbidity: Number(formData.Turbidity),
          Fluoride: Number(formData.Fluoride),
          Nitrate: Number(formData.Nitrate),
          Iron: Number(formData.Iron),
          Hardness: Number(formData.Hardness),
          Chloride: Number(formData.Chloride),
          Bacteria: formData.Bacteria === 'Present' ? 1 : 0
        })
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`API request failed (${res.status}): ${text}`);
      }

      const data = await res.json();
      if (data.success) {
        setPredictionResult(data.data);
      } else {
        setErrorMsg(data.error || 'Prediction failed');
      }
    } catch (err) {
      console.error('Prediction error:', err);
      setErrorMsg(err.message || 'Server error during prediction');
    } finally {
      setPredicting(false);
    }
  };

  const handleSave = async () => {
    if (!formData.District || !formData.Mandal || !formData.Village) {
      setErrorMsg('District, Mandal, and Village Name are required');
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`${API_BASE_URL}/villages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          pH: Number(formData.pH),
          TDS: Number(formData.TDS),
          Turbidity: Number(formData.Turbidity),
          Fluoride: Number(formData.Fluoride),
          Nitrate: Number(formData.Nitrate),
          Iron: Number(formData.Iron),
          Hardness: Number(formData.Hardness),
          Chloride: Number(formData.Chloride),
          Bacteria: formData.Bacteria === 'Present' ? 1 : 0
        })
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`API request failed (${res.status}): ${text}`);
      }

      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => {
          navigate(`/report?district=${encodeURIComponent(formData.District)}&mandal=${encodeURIComponent(formData.Mandal)}&village=${encodeURIComponent(formData.Village)}`);
        }, 1200);
      } else {
        setErrorMsg(data.error || 'Failed to save village data');
      }
    } catch (err) {
      console.error('Save error:', err);
      setErrorMsg(err.message || 'Server error while saving record');
    } finally {
      setSaving(false);
    }
  };

  const paramFields = [
    { key: 'pH', label: 'pH Value', min: 0, max: 14, step: 0.1, unit: '' },
    { key: 'TDS', label: 'TDS (Total Dissolved Solids)', min: 0, max: 2000, step: 1, unit: 'mg/L' },
    { key: 'Turbidity', label: 'Turbidity', min: 0, max: 20, step: 0.1, unit: 'NTU' },
    { key: 'Fluoride', label: 'Fluoride', min: 0, max: 10, step: 0.01, unit: 'mg/L' },
    { key: 'Nitrate', label: 'Nitrate', min: 0, max: 200, step: 0.1, unit: 'mg/L' },
    { key: 'Iron', label: 'Iron', min: 0, max: 5, step: 0.01, unit: 'mg/L' },
    { key: 'Hardness', label: 'Total Hardness', min: 0, max: 1000, step: 1, unit: 'mg/L' },
    { key: 'Chloride', label: 'Chloride', min: 0, max: 1000, step: 1, unit: 'mg/L' }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      <div className="flex items-center space-x-4">
        <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
          <PlusCircle className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Test & Register New Village Water Sample</h1>
          <p className="text-sm text-slate-400">Input water parameter measurements to execute Random Forest prediction and save to central database.</p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm font-semibold flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-400" />
          {errorMsg}
        </div>
      )}

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          Village record saved permanently! Redirecting to official report page...
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* INPUT FORM */}
        <div className="lg:col-span-7 glass-card p-6 sm:p-8 space-y-6">
          
          <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" /> 1. Location Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">District *</label>
              <input
                type="text"
                value={formData.District}
                onChange={(e) => handleInputChange('District', e.target.value)}
                placeholder="e.g. Tirupati"
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Mandal *</label>
              <input
                type="text"
                value={formData.Mandal}
                onChange={(e) => handleInputChange('Mandal', e.target.value)}
                placeholder="e.g. Renigunta"
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Village Name *</label>
              <input
                type="text"
                value={formData.Village}
                onChange={(e) => handleInputChange('Village', e.target.value)}
                placeholder="e.g. New Village"
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:outline-none font-bold"
              />
            </div>
          </div>

          <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3 pt-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" /> 2. Chemical & Biological Water Parameters
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {paramFields.map((p) => (
              <div key={p.key}>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-semibold text-slate-300">{p.label}</label>
                  <span className="text-slate-400">{p.unit}</span>
                </div>
                <input
                  type="number"
                  step={p.step}
                  min={p.min}
                  max={p.max}
                  value={formData[p.key]}
                  onChange={(e) => handleInputChange(p.key, e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-cyan-300 font-bold text-sm focus:border-cyan-500 focus:outline-none"
                />
              </div>
            ))}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Coliform Bacteria *</label>
              <select
                value={formData.Bacteria}
                onChange={(e) => handleInputChange('Bacteria', e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-bold focus:border-cyan-500 focus:outline-none"
              >
                <option value="Absent">Absent (Safe 0)</option>
                <option value="Present">Present (Hazardous 1)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 border-t border-slate-800">
            <button
              onClick={handlePredict}
              disabled={predicting}
              className="w-full sm:flex-1 py-3.5 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 text-sm"
            >
              <Sparkles className="w-4 h-4 text-white" />
              <span>{predicting ? 'Predicting Probabilities...' : 'Predict Water Quality'}</span>
            </button>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full sm:flex-1 py-3.5 px-6 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 text-sm"
            >
              <Save className="w-4 h-4 text-white" />
              <span>{saving ? 'Saving Record...' : 'Save Village Data'}</span>
            </button>
          </div>

        </div>

        {/* PREDICTION PREVIEW CARD */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 border-cyan-500/30 sticky top-24 space-y-6">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-cyan-400" /> Real-time Calibrated Prediction Result
            </h2>

            {predictionResult ? (
              <div className="space-y-6">
                <div className="flex items-center justify-center">
                  <WaterGauge score={predictionResult.waterQualityScore} isDrinkable={predictionResult.status === 'Safe'} />
                </div>

                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="uppercase font-bold text-slate-400">Classification</span>
                    <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                      predictionResult.status === 'Safe' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}>
                      {predictionResult.prediction}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs font-semibold pt-1">
                    <div className="flex justify-between text-emerald-400">
                      <span>Safe Probability:</span>
                      <span className="font-bold">{predictionResult.safeProbability}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${predictionResult.safeProbability}%` }}></div>
                    </div>

                    <div className="flex justify-between text-rose-400 pt-1">
                      <span>Unsafe Probability:</span>
                      <span className="font-bold">{predictionResult.unsafeProbability}%</span>
                    </div>
                  </div>
                </div>

                {/* Reasons & Recommendation Preview */}
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <span className="font-bold text-cyan-400 block">Reasons:</span>
                  {predictionResult.reasons && predictionResult.reasons.map((r, idx) => (
                    <p key={idx} className="text-slate-300">{r}</p>
                  ))}

                  <div className="pt-2 text-slate-200">
                    <strong className="text-cyan-400 block mb-0.5">Recommendation:</strong>
                    <p>{predictionResult.recommendation}</p>
                  </div>
                </div>

                <button
                  onClick={handleSave}
                  className="w-full py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <Save className="w-4 h-4" /> Save This Result Permanently
                </button>
              </div>
            ) : (
              <div className="py-16 text-center space-y-4 text-slate-400">
                <Activity className="w-12 h-12 text-cyan-500/40 mx-auto animate-pulse" />
                <p className="text-sm font-medium">Click <strong className="text-cyan-400">"Predict Water Quality"</strong> to run calibrated Random Forest probability prediction.</p>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
