// Solara - Direct Power Planning Mode Component
import React from 'react';
import { Zap, Clock, Info } from 'lucide-react';

interface DirectPowerPlanningProps {
  requiredLoadKw: number;
  hoursOfOperation: number;
  onChange: (load: number, hours: number) => void;
}

export const DirectPowerPlanning: React.FC<DirectPowerPlanningProps> = ({
  requiredLoadKw,
  hoursOfOperation,
  onChange
}) => {
  // Calculations
  const dailyKwh = requiredLoadKw * hoursOfOperation;
  const monthlyKwh = dailyKwh * 30;
  const annualKwh = dailyKwh * 365;

  return (
    <div className="space-y-6">
      {/* Information Header */}
      <div className="bg-amber-50/70 border border-amber-200/50 p-4 rounded-2xl flex items-start space-x-3 text-xs">
        <Info className="w-5 h-5 text-yellow-650 shrink-0 mt-0.5" />
        <div className="text-amber-900 space-y-1">
          <p className="font-semibold text-amber-950">Direct Power Mode</p>
          <p className="text-stone-600">For buildings with a known peak load or direct engineering load profile, enter the load and run hours directly to sizing solar capacity.</p>
        </div>
      </div>

      {/* Inputs block */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Load Card */}
        <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-stone-500 tracking-wider uppercase flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-550" />
              Peak Connected Load
            </span>
            <span className="text-lg font-extrabold text-stone-850">{requiredLoadKw} kW</span>
          </div>

          <div className="space-y-2">
            <input
              type="range"
              min="0.5"
              max="50"
              step="0.5"
              value={requiredLoadKw}
              onChange={(e) => onChange(parseFloat(e.target.value), hoursOfOperation)}
              className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-yellow-500"
            />
            <div className="flex justify-between text-[10px] text-stone-400 font-semibold">
              <span>0.5 kW</span>
              <span>25 kW</span>
              <span>50 kW</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs text-stone-500 font-bold">Fine Tuning:</span>
            <input
              type="number"
              min="0.1"
              max="100"
              step="0.1"
              value={requiredLoadKw}
              onChange={(e) => onChange(Math.max(0.1, parseFloat(e.target.value) || 0.5), hoursOfOperation)}
              className="w-20 bg-white border border-stone-200 focus:border-yellow-500/50 focus:outline-none rounded-lg text-stone-800 text-xs px-2 py-1 text-center font-bold"
            />
            <span className="text-xs text-stone-400 font-bold">kW</span>
          </div>
        </div>

        {/* Hours Card */}
        <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-stone-500 tracking-wider uppercase flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-yellow-600" />
              Daily Operation Hours
            </span>
            <span className="text-lg font-extrabold text-stone-850">{hoursOfOperation} Hours</span>
          </div>

          <div className="space-y-2">
            <input
              type="range"
              min="1"
              max="24"
              step="1"
              value={hoursOfOperation}
              onChange={(e) => onChange(requiredLoadKw, parseInt(e.target.value))}
              className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-yellow-500"
            />
            <div className="flex justify-between text-[10px] text-stone-400 font-semibold">
              <span>1 Hour</span>
              <span>12 Hours</span>
              <span>24 Hours</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs text-stone-500 font-bold">Fine Tuning:</span>
            <input
              type="number"
              min="1"
              max="24"
              value={hoursOfOperation}
              onChange={(e) => onChange(requiredLoadKw, Math.min(24, Math.max(1, parseInt(e.target.value) || 4)))}
              className="w-20 bg-white border border-stone-200 focus:border-yellow-500/50 focus:outline-none rounded-lg text-stone-800 text-xs px-2 py-1 text-center font-bold"
            />
            <span className="text-xs text-stone-400 font-bold">Hours</span>
          </div>
        </div>
      </div>

      {/* Calculations Grid */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-stone-100 border border-stone-200/80 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Daily Energy Demand</span>
          <span className="text-base font-extrabold text-yellow-600 mt-2">{dailyKwh.toFixed(1)} kW/h</span>
          <span className="text-[9px] text-stone-450 mt-1">Kilowatt Hours / Day</span>
        </div>
        <div className="bg-stone-100 border border-stone-200/80 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Monthly consumption</span>
          <span className="text-base font-extrabold text-stone-800 mt-2">{monthlyKwh.toFixed(0)} kW/h</span>
          <span className="text-[9px] text-stone-450 mt-1">Kilowatt Hours / Month</span>
        </div>
        <div className="bg-stone-100 border border-stone-200/80 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">Annual Consumption</span>
          <span className="text-base font-extrabold text-stone-800 mt-2">{annualKwh.toLocaleString(undefined, { maximumFractionDigits: 0 })} kW/h</span>
          <span className="text-[9px] text-stone-450 mt-1">Kilowatt Hours / Year</span>
        </div>
      </div>
    </div>
  );
};
