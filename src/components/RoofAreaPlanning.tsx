// Solara - Roof Area Planning Mode Component
import React from 'react';
import { PANEL_SPECS } from '../utils/calculations';
import { Grid, Info } from 'lucide-react';

interface RoofAreaPlanningProps {
  roofArea: number;
  unit: 'sqft' | 'sqm';
  selectedPanel: number;
  onChange: (area: number, unit: 'sqft' | 'sqm') => void;
}

export const RoofAreaPlanning: React.FC<RoofAreaPlanningProps> = ({
  roofArea,
  unit,
  selectedPanel,
  onChange
}) => {
  const panelSpec = PANEL_SPECS[selectedPanel] || PANEL_SPECS[450];
  const areaInSqM = unit === 'sqm' ? roofArea : roofArea * 0.092903;
  const panelAreaSqM = panelSpec.areaSqM;

  // Walkway / Buffer allocation (15% safety space)
  const usableAreaSqM = areaInSqM * 0.85;
  const maxPanels = Math.max(0, Math.floor(usableAreaSqM / panelAreaSqM));
  const maxCapacityKw = (maxPanels * panelSpec.wattage) / 1000;
  
  // Generation output
  const baseYieldMultiplier = 5.5 * 0.8; // 4.4
  const expectedDailyGenKwh = maxCapacityKw * baseYieldMultiplier;

  return (
    <div className="space-y-6">
      {/* Information Header */}
      <div className="bg-amber-50/70 border border-amber-200/50 p-4 rounded-2xl flex items-start space-x-3 text-xs">
        <Info className="w-5 h-5 text-yellow-650 shrink-0 mt-0.5" />
        <div className="text-amber-900 space-y-1">
          <p className="font-semibold text-amber-950">Roof Space Planning Mode</p>
          <p className="text-stone-600">Solara allocates <strong>15% safety buffer space</strong> for structural walkways and panel maintenance access (crucial for local code adherence). We auto-calculate max panel capacity.</p>
        </div>
      </div>

      {/* Input Block */}
      <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <span className="text-xs font-bold text-stone-500 tracking-wider uppercase flex items-center gap-1.5">
              <Grid className="w-4 h-4 text-yellow-600" />
              Available Roof Space
            </span>
          </div>

          {/* Unit Toggle */}
          <div className="flex bg-stone-100 p-2 rounded-2xl border border-stone-200/60 gap-2 shrink-0 self-start md:self-auto">
            <button
              onClick={() => onChange(roofArea, 'sqft')}
              type="button"
              className={`px-6 py-3.5 text-xs font-black rounded-xl transition-all cursor-pointer border ${
                unit === 'sqft'
                  ? 'bg-white text-yellow-600 shadow-sm border-stone-200'
                  : 'text-stone-500 hover:text-stone-800 border-transparent'
              }`}
            >
              Square Feet
            </button>
            <button
              onClick={() => onChange(roofArea, 'sqm')}
              type="button"
              className={`px-6 py-3.5 text-xs font-black rounded-xl transition-all cursor-pointer border ${
                unit === 'sqm'
                  ? 'bg-white text-yellow-600 shadow-sm border-stone-200'
                  : 'text-stone-500 hover:text-stone-800 border-transparent'
              }`}
            >
              Square Meters
            </button>
          </div>
        </div>

        {/* Range Slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm font-bold text-stone-700">
            <span>Grid Scope:</span>
            <span className="text-lg text-yellow-600 font-extrabold">{roofArea} {unit === 'sqft' ? 'sq ft' : 'sq m'}</span>
          </div>
          <input
            type="range"
            min={unit === 'sqft' ? '100' : '10'}
            max={unit === 'sqft' ? '3000' : '300'}
            step={unit === 'sqft' ? '25' : '2'}
            value={roofArea}
            onChange={(e) => onChange(parseFloat(e.target.value), unit)}
            className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-yellow-500"
          />
          <div className="flex justify-between text-[10px] text-stone-400 font-semibold">
            <span>{unit === 'sqft' ? '100 sq ft' : '10 sq m'}</span>
            <span>{unit === 'sqft' ? '1500 sq ft' : '150 sq m'}</span>
            <span>{unit === 'sqft' ? '3000 sq ft' : '300 sq m'}</span>
          </div>
        </div>

        {/* Fine-Tuning */}
        <div className="flex items-center space-x-3">
          <span className="text-xs text-stone-500 font-bold">Fine Tuning Area:</span>
          <input
            type="number"
            min="1"
            max="10000"
            value={roofArea}
            onChange={(e) => onChange(Math.max(1, parseFloat(e.target.value) || 100), unit)}
            className="w-24 bg-white border border-stone-200 focus:border-yellow-500/50 focus:outline-none rounded-lg text-stone-800 text-xs px-2 py-1 text-center font-bold"
          />
          <span className="text-xs text-stone-400 font-bold">{unit === 'sqft' ? 'sq ft' : 'sq m'}</span>
        </div>
      </div>

      {/* Sizing Calculations */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-stone-100 border border-stone-200/80 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Max Solar Panels</span>
          <span className="text-base font-extrabold text-yellow-600 mt-2">{maxPanels} Panels</span>
          <span className="text-[9px] text-stone-450 mt-1">Based on {panelSpec.wattage}W Panels</span>
        </div>
        <div className="bg-stone-100 border border-stone-200/80 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Maximum capacity</span>
          <span className="text-base font-extrabold text-stone-800 mt-2">{maxCapacityKw.toFixed(2)} kW</span>
          <span className="text-[9px] text-stone-450 mt-1">Direct peak output potential</span>
        </div>
        <div className="bg-stone-100 border border-stone-200/80 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Max Expected Daily Gen</span>
          <span className="text-base font-extrabold text-stone-800 mt-2">{expectedDailyGenKwh.toFixed(1)} kW/h</span>
          <span className="text-[9px] text-stone-450 mt-1">Yield at 5.5 sun hours</span>
        </div>
      </div>
    </div>
  );
};
