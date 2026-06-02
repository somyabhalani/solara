// Solara - Existing Solar System Mode Component
import React from 'react';
import { calculateFromExistingSystem } from '../utils/calculations';
import { Layers, Zap, Info, CheckSquare } from 'lucide-react';

interface ExistingSolarPlanningProps {
  panelsCount: number;
  panelWattage: number;
  onChange: (count: number, wattage: number) => void;
}

export const ExistingSolarPlanning: React.FC<ExistingSolarPlanningProps> = ({
  panelsCount,
  panelWattage,
  onChange
}) => {
  const { totalCapacityKw, expectedDailyGenKwh, supportedAppliances } =
    calculateFromExistingSystem(panelsCount, panelWattage);

  return (
    <div className="space-y-6">
      {/* Information Header */}
      <div className="bg-amber-50/70 border border-amber-200/50 p-4 rounded-2xl flex items-start space-x-3 text-xs">
        <Info className="w-5 h-5 text-yellow-650 shrink-0 mt-0.5" />
        <div className="text-amber-900 space-y-1">
          <p className="font-semibold text-amber-955">Existing Solar System Mode</p>
          <p className="text-stone-600">Analyze your current setup. Input the size and counts of your existing panels. Solara computes your production yield and showcases which loads can be sustained.</p>
        </div>
      </div>

      {/* Input Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Panels Count */}
        <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-stone-500 tracking-wider uppercase flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-yellow-600" />
              Number of Solar Panels
            </span>
            <span className="text-lg font-extrabold text-stone-850">{panelsCount} Panels</span>
          </div>

          <div className="space-y-2">
            <input
              type="range"
              min="1"
              max="100"
              step="1"
              value={panelsCount}
              onChange={(e) => onChange(parseInt(e.target.value), panelWattage)}
              className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-yellow-500"
            />
            <div className="flex justify-between text-[10px] text-stone-400 font-semibold">
              <span>1 Panel</span>
              <span>50 Panels</span>
              <span>100 Panels</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs text-stone-500 font-bold">Fine Tuning:</span>
            <input
              type="number"
              min="1"
              max="500"
              value={panelsCount}
              onChange={(e) => onChange(Math.max(1, parseInt(e.target.value) || 4), panelWattage)}
              className="w-20 bg-white border border-stone-200 focus:border-yellow-500 focus:outline-none rounded-lg text-stone-800 text-xs px-2 py-1 text-center font-bold"
            />
            <span className="text-xs text-stone-400 font-bold">Panels</span>
          </div>
        </div>

        {/* Panel Wattage Selector */}
        <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-stone-500 tracking-wider uppercase flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-550" />
              Panel Rating (Watts)
            </span>
            <span className="text-lg font-extrabold text-stone-850">{panelWattage} W</span>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-4 gap-2.5">
              {[400, 450, 550, 600].map((watt) => (
                <button
                  key={`watt-btn-${watt}`}
                  onClick={() => onChange(panelsCount, watt)}
                  type="button"
                  className={`py-3.5 text-xs font-black rounded-xl border transition-all cursor-pointer ${
                    panelWattage === watt
                      ? 'bg-yellow-500 text-slate-950 border-yellow-400/25 shadow-md'
                      : 'bg-white text-stone-600 border border-stone-200 hover:text-stone-900 hover:border-stone-300 font-bold'
                  }`}
                >
                  {watt}W
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs text-stone-500 font-bold">Custom Rating:</span>
            <input
              type="number"
              min="50"
              max="1000"
              value={panelWattage}
              onChange={(e) => onChange(panelsCount, Math.max(50, parseInt(e.target.value) || 250))}
              className="w-20 bg-white border border-stone-200 focus:border-yellow-500/50 focus:outline-none rounded-lg text-stone-800 text-xs px-2 py-1 text-center font-bold"
            />
            <span className="text-xs text-stone-400 font-bold">Watts</span>
          </div>
        </div>
      </div>

      {/* Outputs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Stats Column */}
        <div className="grid grid-cols-1 gap-4 md:col-span-1">
          <div className="bg-stone-100 border border-stone-200/80 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Total Capacity</span>
            <span className="text-base font-extrabold text-yellow-600 mt-2">{totalCapacityKw.toFixed(2)} kW</span>
            <span className="text-[9px] text-stone-450 mt-1">Total electrical panel size</span>
          </div>
          <div className="bg-stone-100 border border-stone-200/80 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Expected Daily Gen</span>
            <span className="text-base font-extrabold text-stone-850 mt-2">{expectedDailyGenKwh.toFixed(1)} kW/h</span>
            <span className="text-[9px] text-stone-450 mt-1">Average yield per day</span>
          </div>
        </div>

        {/* Right supported appliances column */}
        <div className="bg-stone-100 border border-stone-200/80 rounded-2xl p-4 md:col-span-2 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest block mb-3">Typical Appliances Supported</span>
            <div className="grid grid-cols-2 gap-2 text-xs text-stone-700">
              {supportedAppliances.map((app, idx) => (
                <div key={`supported-${idx}`} className="flex items-center space-x-2">
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate font-semibold text-stone-750">{app}</span>
                </div>
              ))}
            </div>
          </div>
          <span className="text-[9px] text-stone-450 mt-3 border-t border-stone-200/40 pt-2 block">
            Calculated at average household energy consumption rates
          </span>
        </div>
      </div>
    </div>
  );
};
