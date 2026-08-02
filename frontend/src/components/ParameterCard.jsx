import React from 'react';
import { CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';

const PARAM_METADATA = {
  pH: { name: 'pH Level', limit: '6.5 - 8.5', unit: '', desc: 'Acidity / Alkalinity' },
  TDS: { name: 'TDS', limit: '≤ 500 mg/L', unit: 'mg/L', desc: 'Total Dissolved Solids' },
  Turbidity: { name: 'Turbidity', limit: '≤ 5.0 NTU', unit: 'NTU', desc: 'Water Clarity & Cloudiness' },
  Fluoride: { name: 'Fluoride', limit: '≤ 1.5 mg/L', unit: 'mg/L', desc: 'Mineral Level' },
  Nitrate: { name: 'Nitrate', limit: '≤ 45 mg/L', unit: 'mg/L', desc: 'Agricultural Runoff' },
  Iron: { name: 'Iron', limit: '≤ 0.3 mg/L', unit: 'mg/L', desc: 'Metallic Content' },
  Hardness: { name: 'Hardness', limit: '≤ 300 mg/L', unit: 'mg/L', desc: 'Calcium & Magnesium' },
  Chloride: { name: 'Chloride', limit: '≤ 250 mg/L', unit: 'mg/L', desc: 'Salinity Indicator' },
  Bacteria: { name: 'Bacteria', limit: 'Absent (0)', unit: '', desc: 'Coliform Bio-Contamination' }
};

export default function ParameterCard({ paramKey, value }) {
  const meta = PARAM_METADATA[paramKey] || { name: paramKey, limit: 'Standard', unit: '', desc: '' };
  
  let isSafe = true;
  let statusText = 'Normal';
  let formattedValue = value;

  if (paramKey === 'Bacteria') {
    const isPresent = (value === 1 || String(value).toLowerCase() === 'present' || String(value).toLowerCase() === 'true');
    isSafe = !isPresent;
    statusText = isPresent ? 'Present (Contaminated)' : 'Absent (Safe)';
    formattedValue = isPresent ? 'Present' : 'Absent';
  } else {
    const v = Number(value);
    formattedValue = `${v} ${meta.unit}`.trim();
    if (paramKey === 'pH') {
      isSafe = (v >= 6.5 && v <= 8.5);
      statusText = isSafe ? 'Normal' : (v < 6.5 ? 'Acidic' : 'Alkaline');
    } else if (paramKey === 'TDS') isSafe = v <= 500;
    else if (paramKey === 'Turbidity') isSafe = v <= 5.0;
    else if (paramKey === 'Fluoride') isSafe = v <= 1.5;
    else if (paramKey === 'Nitrate') isSafe = v <= 45.0;
    else if (paramKey === 'Iron') isSafe = v <= 0.3;
    else if (paramKey === 'Hardness') isSafe = v <= 300.0;
    else if (paramKey === 'Chloride') isSafe = v <= 250.0;

    if (!isSafe && paramKey !== 'pH') statusText = 'Elevated Risk';
  }

  return (
    <div className={`p-4 rounded-xl border transition-all duration-200 ${
      isSafe 
        ? 'bg-slate-900/60 border-slate-800 hover:border-slate-700' 
        : 'bg-rose-950/20 border-rose-500/40 hover:border-rose-500/60 shadow-lg shadow-rose-950/20'
    }`}>
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-400 block">{meta.desc}</span>
          <h4 className="text-sm font-bold text-white mt-0.5">{meta.name}</h4>
        </div>
        <div>
          {isSafe ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Safe
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 animate-pulse">
              <AlertTriangle className="w-3 h-3 text-rose-400" /> {statusText}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className={`text-xl font-extrabold ${isSafe ? 'text-cyan-300' : 'text-rose-400'}`}>
          {formattedValue}
        </span>
        <span className="text-[11px] text-slate-400 font-medium">
          WHO Limit: <strong className="text-slate-300">{meta.limit}</strong>
        </span>
      </div>
    </div>
  );
}
