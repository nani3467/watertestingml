import React from 'react';

export default function WaterGauge({ score = 85, isDrinkable = true }) {
  // Angle range -120 to +120 degrees
  const angle = Math.min(120, Math.max(-120, ((score / 100) * 240) - 120));

  const getColor = (s) => {
    if (s >= 75) return '#10b981'; // Green
    if (s >= 50) return '#f59e0b'; // Yellow
    return '#ef4444'; // Red
  };

  const currentColor = getColor(score);

  return (
    <div className="flex flex-col items-center justify-center relative p-4">
      <svg className="w-56 h-36" viewBox="0 0 200 120">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>

        {/* Outer Arc track */}
        <path
          d="M 20 110 A 80 80 0 0 1 180 110"
          fill="none"
          stroke="#334155"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Colored Arc track */}
        <path
          d="M 20 110 A 80 80 0 0 1 180 110"
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray="251"
          strokeDashoffset={251 - (251 * (score / 100))}
          className="transition-all duration-1000 ease-out"
        />

        {/* Gauge Center Needle Hub */}
        <circle cx="100" cy="110" r="10" fill="#0f172a" stroke={currentColor} strokeWidth="4" />

        {/* Needle Line */}
        <g transform={`rotate(${angle}, 100, 110)`} className="transition-transform duration-1000 ease-out">
          <line x1="100" y1="110" x2="100" y2="40" stroke={currentColor} strokeWidth="4" strokeLinecap="round" />
          <circle cx="100" cy="40" r="3.5" fill={currentColor} />
        </g>
      </svg>

      <div className="text-center -mt-4">
        <span className="text-3xl font-extrabold tracking-tight text-white">{score}%</span>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mt-0.5">Water Safety Index</p>
      </div>
    </div>
  );
}
