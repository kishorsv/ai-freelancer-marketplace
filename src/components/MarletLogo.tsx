import React from 'react';

interface MarletLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
  animated?: boolean;
}

export default function MarletLogo({
  className = '',
  size = 32,
  showText = false,
  animated = true,
}: MarletLogoProps) {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* High-Tech Geospatial Radar / Satellite Compass Emblem */}
      <div 
        className="relative flex items-center justify-center flex-shrink-0 transition-transform duration-300 hover:scale-105"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_0_12px_rgba(0,255,148,0.45)]"
        >
          <defs>
            {/* Outer Ring Glow Gradient */}
            <linearGradient id="marlet-grad-ring" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00FF94" />
              <stop offset="50%" stopColor="#00D2FF" />
              <stop offset="100%" stopColor="#7928CA" />
            </linearGradient>

            {/* Core Monogram Gradient */}
            <linearGradient id="marlet-grad-m" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#00FF94" />
              <stop offset="100%" stopColor="#00D2FF" />
            </linearGradient>

            {/* Radar Sweep Radial Gradient */}
            <radialGradient id="marlet-radar-sweep" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#00FF94" stopOpacity="0.4" />
              <stop offset="70%" stopColor="#00D2FF" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>

            {/* Glow Filter */}
            <filter id="marlet-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Radar Background Dish */}
          <circle cx="50" cy="50" r="46" fill="#0A0F14" stroke="#1E293B" strokeWidth="1.5" />
          
          {/* Subtle Radar Sweep Sector */}
          <path
            d="M 50 50 L 50 6 A 44 44 0 0 1 88 28 Z"
            fill="url(#marlet-radar-sweep)"
            className={animated ? 'origin-center animate-[spin_6s_linear_infinite]' : ''}
            opacity="0.6"
          />

          {/* Concentric Radar Range Rings */}
          <circle cx="50" cy="50" r="44" stroke="url(#marlet-grad-ring)" strokeWidth="1.2" strokeOpacity="0.8" />
          <circle cx="50" cy="50" r="32" stroke="#00FF94" strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.5" />
          <circle cx="50" cy="50" r="20" stroke="#00D2FF" strokeWidth="0.8" strokeOpacity="0.4" />
          <circle cx="50" cy="50" r="8" stroke="#FFFFFF" strokeWidth="0.6" strokeOpacity="0.3" />

          {/* Compass Axis Reticles (Crosshairs) */}
          <line x1="50" y1="3" x2="50" y2="14" stroke="#00FF94" strokeWidth="2" strokeLinecap="round" />
          <line x1="50" y1="86" x2="50" y2="97" stroke="#00FF94" strokeWidth="2" strokeLinecap="round" />
          <line x1="3" y1="50" x2="14" y2="50" stroke="#00FF94" strokeWidth="2" strokeLinecap="round" />
          <line x1="86" y1="50" x2="97" y2="50" stroke="#00FF94" strokeWidth="2" strokeLinecap="round" />

          {/* Diagonal Compass Micro-Notches */}
          <line x1="20" y1="20" x2="25" y2="25" stroke="#00D2FF" strokeWidth="1" strokeOpacity="0.6" />
          <line x1="80" y1="20" x2="75" y2="25" stroke="#00D2FF" strokeWidth="1" strokeOpacity="0.6" />
          <line x1="20" y1="80" x2="25" y2="75" stroke="#00D2FF" strokeWidth="1" strokeOpacity="0.6" />
          <line x1="80" y1="80" x2="75" y2="75" stroke="#00D2FF" strokeWidth="1" strokeOpacity="0.6" />

          {/* Satellite Orbit Ellipse */}
          <ellipse
            cx="50"
            cy="50"
            rx="41"
            ry="24"
            fill="none"
            stroke="#00D2FF"
            strokeWidth="0.9"
            strokeDasharray="4 2"
            transform="rotate(-28 50 50)"
            opacity="0.75"
          />

          {/* Orbital Satellite Node (Pulsing Blip) */}
          <g transform="rotate(-28 50 50)">
            <circle cx="89" cy="50" r="3.5" fill="#00FF94" filter="url(#marlet-glow)">
              {animated && (
                <animate
                  attributeName="r"
                  values="3;4.5;3"
                  dur="2s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
            {/* Satellite Solar Panel Cross Wings */}
            <line x1="89" y1="44" x2="89" y2="56" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          </g>

          {/* Central High-Tech Geometric Monogram "M" (Marlet) */}
          <path
            d="M 36 63 L 36 38 L 50 49 L 64 38 L 64 63 L 58 63 L 58 48 L 50 54 L 42 48 L 42 63 Z"
            fill="url(#marlet-grad-m)"
            filter="url(#marlet-glow)"
          />

          {/* Center Sensor Radar Dot */}
          <circle cx="50" cy="50" r="1.5" fill="#00FF94" />
        </svg>
      </div>

      {/* Optional Full Typography Brandlock */}
      {showText && (
        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display font-extrabold text-sm md:text-base tracking-[0.18em] text-white uppercase italic">
              MARLET<span className="text-neon-green">.AI</span>
            </span>
          </div>
          <span className="text-[7.5px] font-mono text-neon-green/80 uppercase tracking-[0.25em] mt-0.5">
            GEOSPATIAL & AI PROTOCOL
          </span>
        </div>
      )}
    </div>
  );
}
