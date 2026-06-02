import React from 'react';
import { APPLIANCE_DEFAULTS } from '../utils/calculations';
import type { Appliance } from '../utils/calculations';
import { Plus, Trash2, Zap, Info } from 'lucide-react';

interface AppliancePlanningProps {
  appliances: Appliance[];
  onChange: (newAppliances: Appliance[]) => void;
}

export const AppliancePlanning: React.FC<AppliancePlanningProps> = ({
  appliances,
  onChange
}) => {
  // Add a new appliance based on preset key
  const handleAddPreset = (key: string) => {
    const preset = APPLIANCE_DEFAULTS[key];
    if (!preset) return;

    const newAppliance: Appliance = {
      id: `${key}_${Date.now()}`,
      name: preset.name,
      quantity: 1,
      wattage: preset.wattage,
      hoursPerDay: preset.hoursPerDay,
      category: preset.category
    };

    onChange([...appliances, newAppliance]);
  };

  // Remove an appliance
  const handleRemove = (id: string) => {
    onChange(appliances.filter(app => app.id !== id));
  };

  // Update specific fields of an appliance
  const handleUpdate = (id: string, updates: Partial<Appliance>) => {
    onChange(
      appliances.map(app => (app.id === id ? { ...app, ...updates } : app))
    );
  };

  // Calculate connected load and consumption for display
  const totals = React.useMemo(() => {
    let connectedLoadWatts = 0;
    let dailyWh = 0;

    appliances.forEach(app => {
      connectedLoadWatts += app.quantity * app.wattage;
      dailyWh += app.quantity * app.wattage * app.hoursPerDay;
    });

    return {
      connectedLoadKw: parseFloat((connectedLoadWatts / 1000).toFixed(2)),
      dailyKwh: parseFloat((dailyWh / 1000).toFixed(2))
    };
  }, [appliances]);

  return (
    <div className="space-y-6">
      {/* Short instructions */}
      <div className="bg-amber-50/70 border border-amber-200/50 p-4 rounded-2xl flex items-start space-x-3 text-xs">
        <Info className="w-5 h-5 text-yellow-650 shrink-0 mt-0.5" />
        <div className="text-amber-900 space-y-1">
          <p className="font-semibold text-amber-950">Add household appliances below to model your load profile.</p>
          <p className="text-stone-600">Solara will automatically compute your connected peak load and daily energy consumption to design the perfect solar layout.</p>
        </div>
      </div>

      {/* Preset quick adding buttons */}
      <div className="space-y-2">
        <label className="text-xs font-black text-stone-500 tracking-wider uppercase">Add Standard Appliances</label>
        <div className="flex flex-wrap gap-2.5">
          {Object.entries(APPLIANCE_DEFAULTS).map(([key, item]) => (
            <button
              key={`preset-${key}`}
              onClick={() => handleAddPreset(key)}
              type="button"
              className="flex items-center space-x-2 px-5 py-3 rounded-full text-xs font-black bg-white hover:bg-stone-50 border border-stone-200 hover:border-yellow-600 text-stone-700 hover:text-yellow-600 transition-all active:scale-95 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4 font-black" />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Appliances List Table */}
      <div className="space-y-3">
        {appliances.length === 0 ? (
          <div className="border border-dashed border-stone-200 bg-stone-50/40 rounded-3xl p-12 text-center text-stone-500 text-xs">
            <Zap className="w-8 h-8 mx-auto text-stone-300 animate-pulse mb-3" />
            <p className="font-semibold text-stone-600">No appliances added yet.</p>
            <p className="text-[10px] text-stone-500 mt-1">Click the presets above to start structuring your daily power planning.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <span className="text-xs font-black text-stone-500 tracking-wider uppercase">Current Appliance List ({appliances.length})</span>
              <div className="flex items-center space-x-4 text-[11px] text-stone-550">
                <span>Load: <strong className="text-stone-850">{totals.connectedLoadKw} kW</strong></span>
                <span>Demand: <strong className="text-stone-850">{totals.dailyKwh} kW/h</strong></span>
              </div>
            </div>

            <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
              {appliances.map((app) => (
                <div
                  key={app.id}
                  className="bg-stone-50 hover:bg-stone-100/50 border border-stone-200/80 hover:border-stone-300 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all duration-200 shadow-sm"
                >
                  {/* Name and Categories */}
                  <div className="w-full md:w-1/4 min-w-0">
                    <input
                      type="text"
                      value={app.name}
                      onChange={(e) => handleUpdate(app.id, { name: e.target.value })}
                      className="bg-transparent border-b border-transparent hover:border-stone-250 focus:border-yellow-600 focus:outline-none text-stone-800 text-sm font-bold truncate w-full pb-0.5"
                    />
                    <span className="text-[9px] font-bold text-stone-400 uppercase tracking-widest block mt-0.5">{app.category}</span>
                  </div>

                  {/* Settings block (Qty, Wattage, Hours) */}
                  <div className="w-full md:w-3/5 grid grid-cols-3 gap-4">
                    {/* Quantity slider */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-stone-500">
                        <span>Quantity</span>
                        <span className="font-bold text-stone-700">{app.quantity}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="20"
                        value={app.quantity}
                        onChange={(e) => handleUpdate(app.id, { quantity: parseInt(e.target.value) })}
                        className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                      />
                    </div>

                    {/* Wattage numerical inputs */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-stone-500">
                        <span>Power (Watts)</span>
                        <span className="font-bold text-stone-700">{app.wattage}W</span>
                      </div>
                      <input
                        type="number"
                        min="1"
                        max="10000"
                        value={app.wattage}
                        onChange={(e) => handleUpdate(app.id, { wattage: Math.max(1, parseInt(e.target.value) || 0) })}
                        className="w-full bg-white border border-stone-200 focus:border-yellow-500/50 focus:outline-none rounded-lg text-stone-800 text-xs px-2 py-1.5 text-center font-bold"
                      />
                    </div>

                    {/* Hours slider */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-stone-500">
                        <span>Hours / Day</span>
                        <span className="font-bold text-stone-700">{app.hoursPerDay}h</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="24"
                        step="0.5"
                        value={app.hoursPerDay}
                        onChange={(e) => handleUpdate(app.id, { hoursPerDay: parseFloat(e.target.value) })}
                        className="w-full h-1.5 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                      />
                    </div>
                  </div>

                  {/* Actions and Output */}
                  <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-4 border-t border-stone-200/40 md:border-none pt-3 md:pt-0 shrink-0">
                    <div className="text-right flex flex-col">
                      <span className="text-[10px] text-stone-500 font-medium">Subtotal Energy</span>
                      <span className="text-xs font-extrabold text-yellow-600">
                        {((app.quantity * app.wattage * app.hoursPerDay) / 1000).toFixed(2)} kW/h
                      </span>
                    </div>

                    <button
                      onClick={() => handleRemove(app.id)}
                      type="button"
                      className="p-2.5 rounded-xl text-stone-500 hover:text-rose-600 bg-stone-100 hover:bg-rose-50 border border-stone-200 hover:border-rose-250 transition-all active:scale-95 cursor-pointer animate-fade-in"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
