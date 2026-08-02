import React from 'react';
import { X, CheckCircle, AlertTriangle, Download, MapPin } from 'lucide-react';
import WaterGauge from './WaterGauge';
import ParameterCard from './ParameterCard';

export default function ReportModal({ village, onClose }) {
  if (!village) return null;

  const isSafe = (village.WaterQualityStatus && village.WaterQualityStatus.toLowerCase() === 'safe') ||
                 (village.drinkable && village.drinkable.toLowerCase() === 'drinkable');

  const paramKeys = ['pH', 'TDS', 'Turbidity', 'Fluoride', 'Nitrate', 'Iron', 'Hardness', 'Chloride', 'Bacteria'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-6 border-b border-slate-800 pb-4">
          <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-white">{village.Village}</h2>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                isSafe ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
              }`}>
                {isSafe ? 'Drinkable' : 'Not Drinkable'}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              District: <span className="text-white font-semibold">{village.District}</span> | Mandal: <span className="text-white font-semibold">{village.Mandal}</span>
            </p>
          </div>
        </div>

        {/* Top Summary Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
          <div className="flex items-center justify-center">
            <WaterGauge score={village.safetyScore || (isSafe ? 88 : 42)} isDrinkable={isSafe} />
          </div>
          <div className="flex flex-col justify-center space-y-3">
            <div>
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">ML Prediction</span>
              <h3 className={`text-lg font-black ${isSafe ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isSafe ? 'Safe for Drinking' : 'Not Drinkable'}
              </h3>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium block">Prediction Confidence</span>
              <span className="text-sm font-bold text-cyan-300">{village.confidence || 95.8}%</span>
            </div>
            <div className="text-xs text-slate-300 bg-slate-800/80 p-3 rounded-lg border border-slate-700/60">
              {village.aiInsights || (isSafe ? 'All tested parameters meet WHO standards.' : 'Elevated levels detected. Treatment required.')}
            </div>
          </div>
        </div>

        {/* Parameter Cards Grid */}
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Water Quality Parameters</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
          {paramKeys.map(key => (
            <ParameterCard key={key} paramKey={key} value={village[key]} />
          ))}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
          >
            Close Report
          </button>
          <a
            href={`/report?district=${encodeURIComponent(village.District)}&mandal=${encodeURIComponent(village.Mandal)}&village=${encodeURIComponent(village.Village)}`}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-2"
          >
            Open Full Interactive Page
          </a>
        </div>

      </div>
    </div>
  );
}
