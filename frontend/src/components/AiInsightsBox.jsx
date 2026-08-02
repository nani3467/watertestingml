import React from 'react';
import { Sparkles, Brain, CheckCircle, AlertOctagon } from 'lucide-react';

export default function AiInsightsBox({ insights, safeProbability = 84.0, unsafeProbability = 16.0, isDrinkable = true }) {
  return (
    <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border border-cyan-500/30 shadow-2xl relative overflow-hidden my-6">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800/80 pb-4 mb-4 gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-inner">
            <Brain className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              Calibrated Machine Learning Engine
              <span className="text-xs font-normal text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-cyan-400" /> predict_proba()
              </span>
            </h3>
            <p className="text-xs text-slate-400">Random Forest Classifier (300 Trees)</p>
          </div>
        </div>

        {/* Probability Bars */}
        <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-xs font-semibold space-y-1 min-w-[180px]">
          <div className="flex justify-between items-center text-emerald-400">
            <span>Safe Probability:</span>
            <span className="font-extrabold">{safeProbability}%</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${safeProbability}%` }}></div>
          </div>
          <div className="flex justify-between items-center text-rose-400 pt-1">
            <span>Unsafe Probability:</span>
            <span className="font-extrabold">{unsafeProbability}%</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm text-slate-200 leading-relaxed font-normal">
          {insights || "Water parameters conform to WHO drinking limits."}
        </p>

        <div className="flex items-center gap-2 text-xs pt-2">
          {isDrinkable ? (
            <div className="flex items-center gap-1.5 text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg">
              <CheckCircle className="w-4 h-4" /> Classification: Safe for Drinking
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-rose-400 font-semibold bg-rose-500/10 border border-rose-500/30 px-3 py-1.5 rounded-lg">
              <AlertOctagon className="w-4 h-4" /> Classification: Not Safe for Drinking
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
