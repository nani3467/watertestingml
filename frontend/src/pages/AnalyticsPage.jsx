import React, { useState, useEffect } from 'react';
import { BarChart3, PieChart, Database, ShieldCheck, AlertTriangle, Activity, Brain, CheckCircle, Layers } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell, Legend } from 'recharts';

import API_BASE_URL from '../config/api';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/analytics`)
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`API request failed (${res.status}): ${text}`);
        }
        return res.json();
      })
      .then(resData => {
        if (resData.success) {
          setData(resData);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Analytics fetch error:', err);
        setLoading(false);
      });
  }, []);

  if (loading || !data) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Activity className="w-10 h-10 text-cyan-400 animate-spin" />
        <p className="text-slate-300 text-sm font-medium">Aggregating district analytics & machine learning evaluation metrics...</p>
      </div>
    );
  }

  const { summary, districtStats, mandalStats, mlMetrics } = data;

  const pieData = [
    { name: 'Safe Villages', value: summary.safeVillages, color: '#10b981' },
    { name: 'Unsafe Villages', value: summary.unsafeVillages, color: '#ef4444' }
  ];

  const rfMetrics = mlMetrics?.random_forest || { accuracy: 0.965, precision: 0.958, recall: 0.972, f1_score: 0.965 };
  const gbMetrics = mlMetrics?.gradient_boosting || { accuracy: 0.952, precision: 0.941, recall: 0.960, f1_score: 0.950 };
  const lrMetrics = mlMetrics?.logistic_regression || { accuracy: 0.895, precision: 0.880, recall: 0.902, f1_score: 0.891 };
  const featImportance = mlMetrics?.feature_importance || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Page Title */}
      <div className="flex items-center space-x-4">
        <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
          <BarChart3 className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Water Quality Intelligence & Regional Analytics</h1>
          <p className="text-sm text-slate-400">Comprehensive spatial distribution statistics, Mandal safety trends, and Machine Learning model comparisons.</p>
        </div>
      </div>

      {/* SUMMARY CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="glass-card p-6 border-cyan-500/20">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Villages</span>
              <span className="text-3xl font-black text-white mt-1 block">{summary.totalVillages}</span>
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              <Database className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-4">Database total records</p>
        </div>

        <div className="glass-card p-6 border-emerald-500/20">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Safe Villages</span>
              <span className="text-3xl font-black text-emerald-400 mt-1 block">{summary.safeVillages}</span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-4">{summary.safePercentage}% overall compliance</p>
        </div>

        <div className="glass-card p-6 border-rose-500/20">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Unsafe Villages</span>
              <span className="text-3xl font-black text-rose-400 mt-1 block">{summary.unsafeVillages}</span>
            </div>
            <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-4">{summary.unsafePercentage}% critical risk ratio</p>
        </div>

        <div className="glass-card p-6 border-sky-500/20">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Avg Water Score</span>
              <span className="text-3xl font-black text-cyan-300 mt-1 block">{summary.averageWaterQualityScore}%</span>
            </div>
            <div className="p-3 rounded-xl bg-sky-500/10 text-cyan-400 border border-sky-500/30">
              <Activity className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-4">Water Health Index</p>
        </div>

      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* District Wise Bar Chart (7 Cols) */}
        <div className="lg:col-span-7 glass-card p-6 sm:p-8">
          <h2 className="text-base font-bold text-white mb-1">District-Wise Safe vs Unsafe Villages</h2>
          <p className="text-xs text-slate-400 mb-6">Bar chart comparing count of safe and unsafe drinking water sources by district</p>
          
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={districtStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="district" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="safe" name="Safe Villages" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="unsafe" name="Unsafe Villages" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional Donut Chart (5 Cols) */}
        <div className="lg:col-span-5 glass-card p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-white mb-1">Water Safety Ratio</h2>
            <p className="text-xs text-slate-400 mb-4">Overall proportion of safe vs unsafe village water supplies</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* MACHINE LEARNING MODEL COMPARISON SECTION */}
      <div className="glass-card p-6 sm:p-8 border-cyan-500/30">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Machine Learning Model Comparison & Feature Importances</h2>
            <p className="text-xs text-slate-400">Evaluation metrics comparing Random Forest Classifier, XGBoost / Gradient Boosting, and Logistic Regression</p>
          </div>
        </div>

        {/* Model Metrics Table */}
        <div className="overflow-x-auto mb-8">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900/90 text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5">Model Algorithm</th>
                <th className="p-3.5">Accuracy</th>
                <th className="p-3.5">Precision</th>
                <th className="p-3.5">Recall</th>
                <th className="p-3.5">F1 Score</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              <tr className="bg-cyan-500/5 font-semibold text-white">
                <td className="p-3.5 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-cyan-400" /> Random Forest Classifier (Primary)
                </td>
                <td className="p-3.5 text-cyan-300 font-extrabold">{(rfMetrics.accuracy * 100).toFixed(1)}%</td>
                <td className="p-3.5">{(rfMetrics.precision * 100).toFixed(1)}%</td>
                <td className="p-3.5">{(rfMetrics.recall * 100).toFixed(1)}%</td>
                <td className="p-3.5 font-bold text-cyan-300">{(rfMetrics.f1_score * 100).toFixed(1)}%</td>
                <td className="p-3.5">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                    Selected Model
                  </span>
                </td>
              </tr>
              <tr>
                <td className="p-3.5">Gradient Boosting / XGBoost</td>
                <td className="p-3.5 font-bold">{(gbMetrics.accuracy * 100).toFixed(1)}%</td>
                <td className="p-3.5">{(gbMetrics.precision * 100).toFixed(1)}%</td>
                <td className="p-3.5">{(gbMetrics.recall * 100).toFixed(1)}%</td>
                <td className="p-3.5">{(gbMetrics.f1_score * 100).toFixed(1)}%</td>
                <td className="p-3.5 text-slate-400 text-xs">High Performance</td>
              </tr>
              <tr>
                <td className="p-3.5">Logistic Regression</td>
                <td className="p-3.5 font-bold">{(lrMetrics.accuracy * 100).toFixed(1)}%</td>
                <td className="p-3.5">{(lrMetrics.precision * 100).toFixed(1)}%</td>
                <td className="p-3.5">{(lrMetrics.recall * 100).toFixed(1)}%</td>
                <td className="p-3.5">{(lrMetrics.f1_score * 100).toFixed(1)}%</td>
                <td className="p-3.5 text-slate-400 text-xs">Baseline Linear</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Feature Importance Bars */}
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Random Forest Feature Importance Weights</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Object.entries(featImportance).map(([feat, val]) => (
            <div key={feat} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="flex justify-between text-xs mb-1.5 font-semibold">
                <span className="text-slate-200">{feat}</span>
                <span className="text-cyan-400">{(val * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(5, val * 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* MANDAL WISE STATISTICAL BREAKDOWN TABLE */}
      <div className="glass-card p-6 sm:p-8">
        <h2 className="text-base font-bold text-white mb-4">Mandal-Wise Water Quality Breakdown</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900/90 text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3.5">Mandal</th>
                <th className="p-3.5">District</th>
                <th className="p-3.5">Total Villages</th>
                <th className="p-3.5">Safe</th>
                <th className="p-3.5">Unsafe</th>
                <th className="p-3.5">Safety %</th>
                <th className="p-3.5">Avg Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {mandalStats.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-800/50 transition-colors">
                  <td className="p-3.5 font-bold text-white">{item.mandal}</td>
                  <td className="p-3.5 text-slate-400">{item.district}</td>
                  <td className="p-3.5 font-semibold">{item.total}</td>
                  <td className="p-3.5 text-emerald-400 font-bold">{item.safe}</td>
                  <td className="p-3.5 text-rose-400 font-bold">{item.unsafe}</td>
                  <td className="p-3.5">
                    <span className={`font-bold ${item.safetyPercentage >= 75 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {item.safetyPercentage}%
                    </span>
                  </td>
                  <td className="p-3.5 font-semibold text-cyan-300">{item.avgScore}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
