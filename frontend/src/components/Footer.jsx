import React from 'react';
import { Droplets, ShieldCheck, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950/90 text-slate-400 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                <Droplets className="w-5 h-5 text-cyan-400" />
              </div>
              <span className="font-bold text-lg text-white">Village Water Quality Intelligence System</span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Empowering rural communities and public health departments with AI-driven real-time drinking water safety prediction, parameter testing, and analytics based on WHO & BIS IS 10500 standards.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Quick Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-cyan-400 transition-colors">Village Search</a></li>
              <li><a href="/new-village" className="hover:text-cyan-400 transition-colors">New Sample Prediction</a></li>
              <li><a href="/analytics" className="hover:text-cyan-400 transition-colors">Regional Analytics</a></li>
              <li><a href="/map" className="hover:text-cyan-400 transition-colors">Interactive Water Map</a></li>
              <li><a href="/admin" className="hover:text-cyan-400 transition-colors">Admin Data Portal</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Standards Compliant</h4>
            <div className="space-y-2 text-xs text-slate-400">
              <p className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-cyan-400" /> BIS IS 10500:2012 Drinking Water</p>
              <p className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-cyan-400" /> WHO Global Guidelines</p>
              <p className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-cyan-400" /> Scikit-Learn Random Forest Engine</p>
            </div>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 AquaIntel - Village Water Quality Intelligence System. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Engineered with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for Public Health & Water Security
          </p>
        </div>
      </div>
    </footer>
  );
}
