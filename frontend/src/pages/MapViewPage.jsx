import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, ShieldCheck, AlertTriangle, Eye, Activity, Filter } from 'lucide-react';
import ReportModal from '../components/ReportModal';
import API_BASE_URL from '../config/api';

// Custom SVG Markers for Leaflet
const createCustomIcon = (color) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32">
      <path fill="${color}" stroke="#0f172a" stroke-width="1.5" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: 'custom-map-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
};

const greenIcon = createCustomIcon('#10b981');
const yellowIcon = createCustomIcon('#f59e0b');
const redIcon = createCustomIcon('#ef4444');

export default function MapViewPage() {
  const [villages, setVillages] = useState([]);
  const [filteredVillages, setFilteredVillages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVillageModal, setSelectedVillageModal] = useState(null);

  const [filterDistrict, setFilterDistrict] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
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
          setVillages(data.data);
          setFilteredVillages(data.data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading map villages:', err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let list = villages;
    if (filterDistrict) {
      list = list.filter(v => v.District.toLowerCase() === filterDistrict.toLowerCase());
    }
    if (filterStatus !== 'ALL') {
      list = list.filter(v => {
        const isSafe = (v.WaterQualityStatus && v.WaterQualityStatus.toLowerCase() === 'safe') ||
                       (v.drinkable && v.drinkable.toLowerCase() === 'drinkable');
        return filterStatus === 'SAFE' ? isSafe : !isSafe;
      });
    }
    setFilteredVillages(list);
  }, [filterDistrict, filterStatus, villages]);

  const districts = Array.from(new Set(villages.map(v => v.District)));

  // Center around AP / Tirupati coordinates
  const mapCenter = [13.6288, 79.4192];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <MapPin className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Interactive Water Quality GIS Map</h1>
            <p className="text-sm text-slate-400">Spatial distribution of village drinking water safety levels across districts.</p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-4 bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Safe
          </span>
          <span className="flex items-center gap-1.5 text-amber-400">
            <span className="w-3 h-3 rounded-full bg-amber-500"></span> Moderate
          </span>
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="w-3 h-3 rounded-full bg-rose-500"></span> Unsafe
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-cyan-500/20">
        <div className="flex items-center space-x-4 w-full sm:w-auto">
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold uppercase text-slate-300">Filter District:</span>
          </div>

          <select
            value={filterDistrict}
            onChange={(e) => setFilterDistrict(e.target.value)}
            className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:border-cyan-500 focus:outline-none"
          >
            <option value="">All Districts</option>
            {districts.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <span className="text-xs font-bold uppercase text-slate-300">Status:</span>
          <button
            onClick={() => setFilterStatus('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${filterStatus === 'ALL' ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-300'}`}
          >
            All ({villages.length})
          </button>
          <button
            onClick={() => setFilterStatus('SAFE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${filterStatus === 'SAFE' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'}`}
          >
            Safe
          </button>
          <button
            onClick={() => setFilterStatus('UNSAFE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${filterStatus === 'UNSAFE' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300'}`}
          >
            Unsafe
          </button>
        </div>
      </div>

      {/* MAP CONTAINER */}
      <div className="glass-card p-2 border-cyan-500/30 h-[620px] relative overflow-hidden">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center space-y-3">
            <Activity className="w-10 h-10 text-cyan-400 animate-spin" />
            <p className="text-slate-300 text-sm">Initializing Leaflet Spatial Map...</p>
          </div>
        ) : (
          <MapContainer center={mapCenter} zoom={9} scrollWheelZoom={true} className="w-full h-full rounded-xl">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {filteredVillages.map((village, idx) => {
              const isSafe = (village.WaterQualityStatus && village.WaterQualityStatus.toLowerCase() === 'safe') ||
                             (village.drinkable && village.drinkable.toLowerCase() === 'drinkable');
              const score = village.safetyScore || (isSafe ? 85 : 42);

              let markerIcon = greenIcon;
              if (!isSafe) markerIcon = redIcon;
              else if (score < 75) markerIcon = yellowIcon;

              const lat = village.latitude || 13.6288 + (idx * 0.01);
              const lng = village.longitude || 79.4192 + (idx * 0.01);

              return (
                <Marker key={village._id || idx} position={[lat, lng]} icon={markerIcon}>
                  <Popup>
                    <div className="p-2 space-y-2 text-slate-100">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-1.5">
                        <span className="font-bold text-sm text-white">{village.Village}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isSafe ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                        }`}>
                          {isSafe ? 'Drinkable' : 'Unsafe'}
                        </span>
                      </div>

                      <div className="text-xs space-y-1 text-slate-300">
                        <p>District: <strong className="text-white">{village.District}</strong></p>
                        <p>Mandal: <strong className="text-white">{village.Mandal}</strong></p>
                        <p>Safety Score: <strong className="text-cyan-300">{score}%</strong></p>
                      </div>

                      <button
                        onClick={() => setSelectedVillageModal(village)}
                        className="w-full mt-2 py-1.5 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Full Water Report
                      </button>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        )}
      </div>

      {/* FULL REPORT MODAL */}
      {selectedVillageModal && (
        <ReportModal village={selectedVillageModal} onClose={() => setSelectedVillageModal(null)} />
      )}

    </div>
  );
}
