// Solara - Energy Flow Visualization Component
import React from 'react';
import { Sun, Layers, Cpu, Home, Tv } from 'lucide-react';

interface EnergyFlowProps {
  generationKw: number;
  demandKwh: number;
  connectedLoadKw: number;
}

export const EnergyFlow: React.FC<EnergyFlowProps> = ({
  generationKw,
  demandKwh,
  connectedLoadKw
}) => {
  // Determine power flow speed based on capacity
  const animationDuration = generationKw > 0 ? Math.max(1.5, Math.min(6, 12 / generationKw)) : 0;

  return (
    <div className="relative w-full h-full bg-white border border-stone-200 shadow-glass-light rounded-3xl p-6 flex flex-col justify-between overflow-hidden transition-all duration-300">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-yellow-500/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-48 h-48 rounded-full bg-amber-500/5 blur-3xl pointer-events-none" />

      {/* Header Info */}
      <div className="mb-6 z-10">
        <h3 className="text-sm font-black text-stone-850 tracking-wider uppercase">Live Energy Flow Schematic</h3>
        <p className="text-xs text-stone-600 mt-1">Real-time simulation of electrical currents and systems load</p>
      </div>

      {/* Interactive SVG Flow Diagram */}
      <div className="flex-1 flex items-center justify-center min-h-[300px] z-10">
        <svg viewBox="0 0 600 320" className="w-full max-w-[520px] h-auto overflow-visible">
          {/* SVG Definitions for shadows and gradients */}
          <defs>
            <linearGradient id="sunGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="panelGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <linearGradient id="homeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Animated Connecting Paths (Currents) */}
          {/* Path 1: Sun to Panel */}
          <path
            d="M 120 70 C 180 70, 180 155, 230 155"
            fill="none"
            stroke="#e7e5e4" // stone-200
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="stroke-stone-300"
          />
          {generationKw > 0 && (
            <path
              d="M 120 70 C 180 70, 180 155, 230 155"
              fill="none"
              stroke="#fbbf24" // Amber flow
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="10 14"
              style={{
                animation: `flow ${animationDuration}s linear infinite`,
                filter: 'drop-shadow(0 0 4px #fbbf24)'
              }}
            />
          )}

          {/* Path 2: Panel to Inverter */}
          <path
            d="M 290 155 H 360"
            fill="none"
            stroke="#e7e5e4" // stone-200
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="stroke-stone-300"
          />
          {generationKw > 0 && (
            <path
              d="M 290 155 H 360"
              fill="none"
              stroke="#eab308" // Gold flow
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="10 14"
              style={{
                animation: `flow ${animationDuration * 0.9}s linear infinite`,
                filter: 'drop-shadow(0 0 4px #eab308)'
              }}
            />
          )}

          {/* Path 3: Inverter to Home */}
          <path
            d="M 420 155 C 470 155, 470 230, 480 230"
            fill="none"
            stroke="#e7e5e4" // stone-200
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="stroke-stone-300"
          />
          {generationKw > 0 && (
            <path
              d="M 420 155 C 470 155, 470 230, 480 230"
              fill="none"
              stroke="#10b981" // Emerald flow
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="10 14"
              style={{
                animation: `flow ${animationDuration * 0.8}s linear infinite`,
                filter: 'drop-shadow(0 0 4px #10b981)'
              }}
            />
          )}

          {/* Path 4: Home to Appliances */}
          <path
            d="M 480 230 C 440 230, 420 280, 360 280"
            fill="none"
            stroke="#e7e5e4" // stone-200
            strokeWidth="2.5"
            strokeDasharray="6 6"
            className="stroke-stone-300"
          />
          {connectedLoadKw > 0 && (
            <path
              d="M 480 230 C 440 230, 420 280, 360 280"
              fill="none"
              stroke="#10b981" // Emerald flow
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="8 12"
              style={{
                animation: `flow 2.5s linear infinite`,
                filter: 'drop-shadow(0 0 3px #10b981)'
              }}
            />
          )}

          {/* Render Nodes */}
          {/* Node 1: SUN */}
          <g transform="translate(120, 70)" className="cursor-pointer group">
            <circle r="44" fill="url(#sunGlow)" style={{ filter: 'drop-shadow(0 0 20px rgba(245,158,11,0.25))' }} className="transition-all duration-300 group-hover:scale-105" />
            <circle r="36" fill="#78716c" className="opacity-5 group-hover:opacity-0 transition-opacity" />
            <foreignObject x="-20" y="-20" width="40" height="40">
              <div className="w-full h-full flex items-center justify-center text-white">
                <Sun className="w-7 h-7 animate-spin-slow text-amber-100" />
              </div>
            </foreignObject>
            <text y="62" textAnchor="middle" fill="#44403c" className="font-extrabold text-[11px] tracking-wider uppercase">Solar Irradiation</text>
            <text y="78" textAnchor="middle" fill="#d97706" className="font-extrabold text-[11px]">Active Source</text>
          </g>

          {/* Node 2: SOLAR PANEL */}
          <g transform="translate(260, 155)" className="cursor-pointer group">
            <rect x="-35" y="-35" width="70" height="70" rx="16" fill="url(#panelGlow)" style={{ filter: 'drop-shadow(0 0 16px rgba(234,179,8,0.2))' }} className="transition-all duration-300 group-hover:scale-105" />
            <foreignObject x="-18" y="-18" width="36" height="36">
              <div className="w-full h-full flex items-center justify-center text-white">
                <Layers className="w-6 h-6 text-yellow-50" />
              </div>
            </foreignObject>
            <text y="50" textAnchor="middle" fill="#44403c" className="font-extrabold text-[11px] tracking-wider uppercase">Solar PV</text>
            <text y="66" textAnchor="middle" fill="#ca8a04" className="font-extrabold text-[11px]">{generationKw.toFixed(1)} kW Max</text>
          </g>

          {/* Node 3: INVERTER */}
          <g transform="translate(390, 155)" className="cursor-pointer group">
            <rect x="-32" y="-32" width="64" height="64" rx="16" fill="#f5f5f4" stroke="#d6d3d1" strokeWidth="2.5" className="transition-all duration-300 group-hover:scale-105" />
            <rect x="-32" y="-32" width="64" height="64" rx="16" fill="none" stroke="#eab308" strokeWidth="2" className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ filter: 'drop-shadow(0 0 8px #eab308)' }} />
            <foreignObject x="-16" y="-16" width="32" height="32">
              <div className="w-full h-full flex items-center justify-center text-yellow-600">
                <Cpu className="w-6 h-6 animate-pulse" />
              </div>
            </foreignObject>
            <text y="48" textAnchor="middle" fill="#44403c" className="font-extrabold text-[11px] tracking-wider uppercase">Inverter</text>
            <text y="62" textAnchor="middle" fill="#78716c" className="font-bold text-[10px]">80% Efficiency</text>
          </g>

          {/* Node 4: HOME LOAD */}
          <g transform="translate(480, 230)" className="cursor-pointer group">
            <circle r="38" fill="url(#homeGlow)" style={{ filter: 'drop-shadow(0 0 16px rgba(16,185,129,0.25))' }} className="transition-all duration-300 group-hover:scale-105" />
            <foreignObject x="-18" y="-18" width="36" height="36">
              <div className="w-full h-full flex items-center justify-center text-white">
                <Home className="w-6 h-6 text-emerald-50" />
              </div>
            </foreignObject>
            <text y="52" textAnchor="middle" fill="#44403c" className="font-extrabold text-[11px] tracking-wider uppercase">Daily Consumption</text>
            <text y="68" textAnchor="middle" fill="#059669" className="font-extrabold text-[11px]">{demandKwh.toFixed(1)} kW/h</text>
          </g>
 
          {/* Node 5: APPLIANCES */}
          <g transform="translate(320, 280)" className="cursor-pointer group">
            <circle r="26" fill="#f5f5f4" stroke="#d6d3d1" strokeWidth="2" className="transition-all duration-300 group-hover:scale-105" />
            <circle r="26" fill="none" stroke="#10b981" strokeWidth="1.5" className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ filter: 'drop-shadow(0 0 6px #10b981)' }} />
            <foreignObject x="-13" y="-13" width="26" height="26">
              <div className="w-full h-full flex items-center justify-center text-stone-750">
                <Tv className="w-4.5 h-4.5 group-hover:text-emerald-500 transition-colors" />
              </div>
            </foreignObject>
            <text x="-36" y="5" textAnchor="end" fill="#44403c" className="font-extrabold text-[11px] tracking-wider uppercase">Connected Appliances</text>
            <text x="-36" y="19" textAnchor="end" fill="#78716c" className="font-bold text-[10px]">{connectedLoadKw.toFixed(2)} kW Connected</text>
          </g>
        </svg>
      </div>

      {/* Footer Metrics */}
      <div className="mt-4 pt-4 border-t border-stone-100 flex justify-between items-center z-10 text-xs">
        <div className="flex items-center space-x-2 text-amber-600">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
          <span className="font-extrabold">Active Generation</span>
        </div>
        <span className="text-stone-600 font-bold">Yield Coefficient: <strong className="text-stone-850 font-black">4.4x Capacity</strong></span>
      </div>

      {/* Styled animation keyframes for current flow */}
      <style>{`
        @keyframes flow {
          to {
            stroke-dashoffset: -24;
          }
        }
        .animate-spin-slow {
          animation: spin 20s linear infinite;
        }
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};
