// Solara - Seasonal Solar Generation Comparison Component
import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell
} from 'recharts';
import type { CalculationResults } from '../../utils/calculations';
import { Sun, CloudRain, Snowflake, CheckCircle, AlertTriangle } from 'lucide-react';

interface SeasonalComparisonProps {
  results: CalculationResults;
}

export const SeasonalComparison: React.FC<SeasonalComparisonProps> = ({ results }) => {
  const { dailyDemandKwh, summer, winter, monsoon } = results;

  const data = [
    {
      name: 'Summer (110%)',
      generation: summer.dailyGenKwh,
      demand: dailyDemandKwh,
      balance: parseFloat((summer.dailyGenKwh - dailyDemandKwh).toFixed(2)),
      color: '#f59e0b', // warm solar amber
      icon: Sun
    },
    {
      name: 'Winter (85%)',
      generation: winter.dailyGenKwh,
      demand: dailyDemandKwh,
      balance: parseFloat((winter.dailyGenKwh - dailyDemandKwh).toFixed(2)),
      color: '#0284c7', // cool sky blue
      icon: Snowflake
    },
    {
      name: 'Monsoon (60%)',
      generation: monsoon.dailyGenKwh,
      demand: dailyDemandKwh,
      balance: parseFloat((monsoon.dailyGenKwh - dailyDemandKwh).toFixed(2)),
      color: '#78716c', // overcast stone-500 gray
      icon: CloudRain
    }
  ];

  // Custom tooltips matching the modern daylight dashboard
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      const isSurplus = dataPoint.balance >= 0;
      
      return (
        <div className="bg-white border border-stone-200 p-4 rounded-2xl shadow-xl text-xs space-y-2">
          <p className="font-bold text-stone-800">{dataPoint.name}</p>
          <div className="flex justify-between space-x-6">
            <span className="text-stone-500 font-semibold">Solar Yield:</span>
            <span className="font-bold text-yellow-600">{dataPoint.generation} kW/h</span>
          </div>
          <div className="flex justify-between space-x-6">
            <span className="text-stone-500 font-semibold">Daily Demand:</span>
            <span className="font-bold text-stone-700">{dataPoint.demand} kW/h</span>
          </div>
          <div className="border-t border-stone-100 pt-1.5 flex justify-between space-x-6">
            <span className="text-stone-500 font-semibold">Net Energy:</span>
            <span className={`font-bold ${isSurplus ? 'text-emerald-600' : 'text-rose-600'}`}>
              {isSurplus ? `+${dataPoint.balance}` : dataPoint.balance} kW/h
            </span>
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
        <h3 className="text-sm font-bold text-stone-500 tracking-wider uppercase">Seasonal Yield Comparison</h3>
        <p className="text-xs text-stone-500 mt-1">Impact of seasonal sunlight variance on daily electrical balances</p>
      </div>

      {/* Chart container */}
      <div className="flex-1 min-h-[220px] w-full z-10 py-2">
        <ResponsiveContainer width="100%" height={210}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" opacity={0.3} vertical={false} />
            <XAxis
              dataKey="name"
              stroke="#78716c"
              fontSize={10.5}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#78716c"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              label={{ value: 'Daily Energy (kW/h)', angle: -90, position: 'insideLeft', offset: 5, fill: '#78716c', fontSize: 10 }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f5f5f4', opacity: 0.2 }} />
            
            {/* Horizontal reference line showing demand threshold */}
            <ReferenceLine y={dailyDemandKwh} stroke="#10b981" strokeWidth={1.5} strokeDasharray="5 5" label={{ value: 'Demand Threshold', position: 'top', fill: '#10b981', fontSize: 9.5, fontWeight: 'bold' }} />

            <Bar dataKey="generation" radius={[8, 8, 0, 0]} maxBarSize={36}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Breakdown Details Grid */}
      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-stone-100 mt-2 z-10 text-xs">
        {data.map((item, idx) => {
          const isSurplus = item.balance >= 0;
          const Icon = item.icon;

          return (
            <div key={`season-box-${idx}`} className="flex flex-col p-3 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-1">
              <div className="flex items-center space-x-1.5 text-stone-600">
                <Icon className="w-4 h-4" style={{ color: item.color }} />
                <span className="font-bold text-[11px] truncate">{item.name.split(' ')[0]}</span>
              </div>
              <div className="flex flex-col pt-1">
                <span className="text-[10px] text-stone-400">Yield / Mo</span>
                <span className="font-bold text-stone-700">
                  {idx === 0 ? summer.monthlyGenKwh : idx === 1 ? winter.monthlyGenKwh : monsoon.monthlyGenKwh} kW/h
                </span>
              </div>
              <div className="flex items-center space-x-1 pt-1.5 border-t border-stone-100 mt-1">
                {isSurplus ? (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                )}
                <span className={`font-bold text-[10px] truncate ${isSurplus ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {isSurplus ? `+${(item.balance * 30).toFixed(0)} kW/h` : `${(item.balance * 30).toFixed(0)} kW/h`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
