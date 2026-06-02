// Solara - Appliance Consumption Breakdown Pie/Donut Visualization Component
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { Appliance } from '../../utils/calculations';
import { Zap, AlertCircle } from 'lucide-react';

interface ApplianceBreakdownProps {
  appliances: Appliance[];
}

export const ApplianceBreakdown: React.FC<ApplianceBreakdownProps> = ({ appliances }) => {
  // If no appliances are configured (e.g. user is in Direct Power mode or Roof Area mode),
  // we will provide an educational typical household load profile.
  const hasCustomAppliances = appliances.length > 0;
  
  const displayData = React.useMemo(() => {
    if (hasCustomAppliances) {
      return appliances.map((app) => {
        const dailyKwh = (app.quantity * app.wattage * app.hoursPerDay) / 1000;
        return {
          name: app.name,
          value: parseFloat(dailyKwh.toFixed(3)),
          watts: app.wattage,
          qty: app.quantity,
          color: undefined as string | undefined
        };
      }).filter((item) => item.value > 0);
    } else {
      // Typical standard household fallback profile
      return [
        { name: 'Air Conditioning', value: 12.0, watts: 1500, qty: 1, color: '#f43f5e' },
        { name: 'Refrigerator', value: 4.8, watts: 200, qty: 1, color: '#f97316' },
        { name: 'Lighting & Fans', value: 3.5, watts: 300, qty: 8, color: '#fbbf24' },
        { name: 'Computing / TVs', value: 2.2, watts: 400, qty: 2, color: '#8b5cf6' },
        { name: 'Water Pumping', value: 1.5, watts: 750, qty: 1, color: '#10b981' }
      ];
    }
  }, [appliances, hasCustomAppliances]);

  const COLORS = ['#f43f5e', '#f97316', '#fbbf24', '#8b5cf6', '#10b981', '#ec4899', '#3b82f6', '#14b8a6'];

  const totalDailyKwh = React.useMemo(() => {
    return displayData.reduce((acc, curr) => acc + curr.value, 0);
  }, [displayData]);

  // Sort descending to find primary driver
  const sortedDrivers = React.useMemo(() => {
    return [...displayData].sort((a, b) => b.value - a.value);
  }, [displayData]);

  const topDriverName = sortedDrivers[0]?.name || 'N/A';
  const topDriverPct = totalDailyKwh > 0 ? ((sortedDrivers[0]?.value || 0) / totalDailyKwh) * 100 : 0;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0];
      const pct = totalDailyKwh > 0 ? (dataPoint.value / totalDailyKwh) * 100 : 0;
      
      return (
        <div className="bg-white border border-stone-200 p-4 rounded-2xl shadow-xl text-xs space-y-1">
          <p className="font-bold text-stone-850">{dataPoint.name}</p>
          <div className="flex justify-between space-x-6">
            <span className="text-stone-500 font-semibold">Consumption:</span>
            <span className="font-bold text-yellow-600">{dataPoint.value.toFixed(2)} kW/h/day</span>
          </div>
          <div className="flex justify-between space-x-6">
            <span className="text-stone-500 font-semibold">Load Share:</span>
            <span className="font-bold text-amber-600">{pct.toFixed(1)}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="relative w-full h-full bg-white border border-stone-200 shadow-glass-light rounded-3xl p-6 flex flex-col justify-between overflow-hidden transition-all duration-300">
      {/* Title */}
      <div className="mb-4 z-10">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-sm font-bold text-stone-500 tracking-wider uppercase">Load Breakdown</h3>
            <p className="text-xs text-stone-550 mt-1">
              {hasCustomAppliances ? 'Energy distribution based on added appliances' : 'Educational baseline of household electrical profiles'}
            </p>
          </div>
          {!hasCustomAppliances && (
            <span className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full border border-stone-200 flex items-center gap-1 shrink-0 font-bold">
              <AlertCircle className="w-3.5 h-3.5 text-yellow-600" />
              Baseline Demo
            </span>
          )}
        </div>
      </div>

      {/* Donut Chart Block */}
      <div className="flex-1 flex items-center justify-center min-h-[170px] relative z-10 my-2">
        {totalDailyKwh === 0 ? (
          <div className="text-center text-stone-400 text-xs flex flex-col items-center justify-center py-6">
            <Zap className="w-8 h-8 text-stone-300 animate-bounce mb-2" />
            <p className="font-semibold text-stone-600">Awaiting appliance selections...</p>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col md:flex-row items-center justify-around gap-4">
            <div className="w-40 h-40 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomTooltip />} />
                  <Pie
                    data={displayData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={72}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {displayData.map((entry: any, index: number) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.color || COLORS[index % COLORS.length]} 
                        style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.06))' }}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Inner details overlays */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none flex flex-col items-center">
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Total</span>
                <span className="text-sm font-extrabold text-stone-850 mt-0.5">{totalDailyKwh.toFixed(1)}</span>
                <span className="text-[9px] text-stone-500 font-bold">kW/h</span>
              </div>
            </div>

            {/* Top Energy Driver */}
            <div className="flex flex-col text-xs max-w-[160px] text-center md:text-left">
              <span className="text-stone-400 uppercase tracking-wider text-[10px] font-bold">Primary Driver</span>
              <span className="font-extrabold text-stone-750 mt-1 truncate">{topDriverName}</span>
              <span className="text-[11px] text-rose-600 font-bold mt-0.5">
                Consumes {topDriverPct.toFixed(1)}% of total load
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Styled Legend grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-stone-100 pt-4 mt-2 z-10 text-[11px]">
        {sortedDrivers.slice(0, 4).map((item, idx) => {
          const color = item.color || COLORS[displayData.indexOf(item) % COLORS.length];
          const itemPct = totalDailyKwh > 0 ? (item.value / totalDailyKwh) * 100 : 0;
          return (
            <div key={`legend-${idx}`} className="flex items-center justify-between py-0.5">
              <div className="flex items-center space-x-1.5 truncate pr-2">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="text-stone-500 truncate font-semibold">{item.name}</span>
              </div>
              <span className="font-extrabold text-stone-700 shrink-0">{itemPct.toFixed(0)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
