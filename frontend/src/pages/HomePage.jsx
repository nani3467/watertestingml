import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Droplets, ShieldCheck, AlertTriangle, ArrowRight, Sparkles, Filter, Database, Activity } from 'lucide-react';

import API_BASE_URL from '../config/api';

export default function HomePage() {
  const navigate = useNavigate();
  const [hierarchy, setHierarchy] = useState({});
  const [districts, setDistricts] = useState([]);
  const [mandals, setMandals] = useState([]);
  const [villages, setVillages] = useState([]);

  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedMandal, setSelectedMandal] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [allVillagesData, setAllVillagesData] = useState([]);
  const [stats, setStats] = useState({ total: 0, safe: 0, unsafe: 0, avgScore: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch locations hierarchy
    fetch(`${API_BASE_URL}/villages/locations`)
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`API request failed (${res.status}): ${text}`);
        }
        return res.json();
      })
      .then(data => {
        if (data.success) {
          setHierarchy(data.hierarchy);
          setDistricts(Object.keys(data.hierarchy));
        }
      })
      .catch(err => console.error('Error fetching locations:', err));

    // Fetch summary stats & villages list
    fetch(`${API_BASE_URL}/villages`)
      .then(async (res) => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`API request failed (${res.status}): ${text}`);
        }
        return res.json();
      })
      .then(data => {
        if (data.success) {
          setAllVillagesData(data.data);
          const total = data.data.length;
          const safe = data.data.filter(v => 
            (v.WaterQualityStatus && v.WaterQualityStatus.toLowerCase() === 'safe') ||
            (v.drinkable && v.drinkable.toLowerCase() === 'drinkable')
          ).length;
          const unsafe = total - safe;
          const scoreSum = data.data.reduce((acc, v) => acc + (v.safetyScore || (v.WaterQualityStatus === 'Safe' ? 85 : 42)), 0);
          const avgScore = total > 0 ? (scoreSum / total).toFixed(1) : 0;

          setStats({ total, safe, unsafe, avgScore });
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching villages:', err);
        setLoading(false);
      });
  }, []);

  // Cascading dropdown handlers
  const handleDistrictChange = (d) => {
    setSelectedDistrict(d);
    setSelectedMandal('');
    setSelectedVillage('');
    if (d && hierarchy[d]) {
      setMandals(Object.keys(hierarchy[d]));
    } else {
      setMandals([]);
    }
    setVillages([]);
  };

  const handleMandalChange = (m) => {
    setSelectedMandal(m);
    setSelectedVillage('');
    if (selectedDistrict && m && hierarchy[selectedDistrict][m]) {
      setVillages(hierarchy[selectedDistrict][m]);
    } else {
      setVillages([]);
    }
  };

  const handleVillageSelect = (v) => {
    setSelectedVillage(v);
  };

  const handleSearchChange = (q) => {
    setSearchQuery(q);
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    const query = q.toLowerCase();
    const matches = allVillagesData.filter(v =>
      v.Village.toLowerCase().includes(query) ||
      v.Mandal.toLowerCase().includes(query) ||
      v.District.toLowerCase().includes(query)
    ).slice(0, 8);
    setSearchResults(matches);
  };

  const handleViewReport = (d, m, v) => {
    const dist = d || selectedDistrict;
    const man = m || selectedMandal;
    const vil = v || selectedVillage;

    if (!dist || !man || !vil) return;

    navigate(`/report?district=${encodeURIComponent(dist)}&mandal=${encodeURIComponent(man)}&village=${encodeURIComponent(vil)}`);
  };

  return (
    <div className="space-y-16">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20">
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-5xl mx-auto text-center px-4 space-y-6 relative z-10">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold shadow-lg shadow-cyan-500/10">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            AI-Driven Drinking Water Safety Portal & Prediction System
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
            Village Water Quality <br />
            <span className="gradient-text">Intelligence System</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Monitor real-time water quality parameters, test drinkability using Machine Learning models, and ensure public health security across villages.
          </p>

          {/* SEARCH & SELECTION CARD */}
          <div className="glass-card p-6 sm:p-8 max-w-4xl mx-auto shadow-2xl relative border-cyan-500/30">
            
            {/* Live Search Bar */}
            <div className="relative mb-6">
              <div className="relative flex items-center">
                <Search className="w-5 h-5 text-cyan-400 absolute left-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search any Village, Mandal, or District (e.g. Adusupalem, Renigunta, Tirupati)..."
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-slate-900/90 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 text-sm sm:text-base font-medium shadow-inner"
                />
              </div>

              {/* Search Suggestions Dropdown */}
              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 overflow-hidden max-h-72 overflow-y-auto">
                  {searchResults.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleViewReport(item.District, item.Mandal, item.Village)}
                      className="p-3.5 hover:bg-slate-800 border-b border-slate-800/80 cursor-pointer flex items-center justify-between text-left transition-colors"
                    >
                      <div>
                        <span className="font-bold text-white text-sm block">{item.Village}</span>
                        <span className="text-xs text-slate-400">{item.Mandal} Mandal, {item.District} District</span>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                        (item.WaterQualityStatus === 'Safe' || item.drinkable === 'Drinkable')
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      }`}>
                        {item.WaterQualityStatus || item.drinkable}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-cyan-400" /> Select Location Hierarchy
              </span>
              <span className="text-xs text-slate-500">Select District → Mandal → Village</span>
            </div>

            {/* Cascading Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              
              {/* District Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 text-left">District</label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:outline-none"
                >
                  <option value="">-- Select District --</option>
                  {districts.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Mandal Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 text-left">Mandal</label>
                <select
                  value={selectedMandal}
                  onChange={(e) => handleMandalChange(e.target.value)}
                  disabled={!selectedDistrict}
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:outline-none disabled:opacity-50"
                >
                  <option value="">-- Select Mandal --</option>
                  {mandals.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Village Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 text-left">Village</label>
                <select
                  value={selectedVillage}
                  onChange={(e) => handleVillageSelect(e.target.value)}
                  disabled={!selectedMandal}
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:border-cyan-500 focus:outline-none disabled:opacity-50"
                >
                  <option value="">-- Select Village --</option>
                  {villages.map(v => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>

            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => handleViewReport()}
                disabled={!selectedVillage}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <span>Check Water Report</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('/new-village')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-slate-300 bg-slate-800/80 hover:bg-slate-700 hover:text-white border border-slate-700 transition-all text-sm flex items-center justify-center gap-2"
              >
                <span>Test New Village</span>
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* SYSTEM METRICS DASHBOARD CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="glass-card p-6 glass-card-hover border-cyan-500/20">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Total Monitored</span>
                <span className="text-3xl font-black text-white mt-1 block">{loading ? '...' : stats.total}</span>
              </div>
              <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                <Database className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-4">Villages indexed in database</p>
          </div>

          <div className="glass-card p-6 glass-card-hover border-emerald-500/20">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Safe Drinkable</span>
                <span className="text-3xl font-black text-emerald-400 mt-1 block">{loading ? '...' : stats.safe}</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-4">{stats.total > 0 ? ((stats.safe / stats.total) * 100).toFixed(1) : 0}% compliance rate</p>
          </div>

          <div className="glass-card p-6 glass-card-hover border-rose-500/20">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Unsafe / At Risk</span>
                <span className="text-3xl font-black text-rose-400 mt-1 block">{loading ? '...' : stats.unsafe}</span>
              </div>
              <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30">
                <AlertTriangle className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-4">Require immediate treatment</p>
          </div>

          <div className="glass-card p-6 glass-card-hover border-sky-500/20">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Avg Water Score</span>
                <span className="text-3xl font-black text-cyan-300 mt-1 block">{loading ? '...' : stats.avgScore}%</span>
              </div>
              <div className="p-3 rounded-xl bg-sky-500/10 text-cyan-400 border border-sky-500/30">
                <Activity className="w-6 h-6" />
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-4">Overall regional index</p>
          </div>

        </div>
      </section>

    </div>
  );
}
