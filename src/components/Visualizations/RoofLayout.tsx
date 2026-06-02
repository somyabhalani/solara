// Solara - Roof Layout Grid Planner Component
import React from 'react';
import { PANEL_SPECS } from '../../utils/calculations';
import { Grid } from 'lucide-react';

interface RoofLayoutProps {
  roofArea: number; // in sq ft or sq m
  unit: 'sqft' | 'sqm';
  panelsCount: number;
  selectedPanel: number;
}

export const RoofLayout: React.FC<RoofLayoutProps> = ({
  roofArea,
  unit,
  panelsCount,
  selectedPanel
}) => {
  const panelSpec = PANEL_SPECS[selectedPanel] || PANEL_SPECS[450];
  
  // Normalize roof area to Sq Meters for layout physics
  const roofAreaSqM = unit === 'sqm' ? roofArea : roofArea * 0.092903;
  const panelAreaSqM = panelSpec.areaSqM;

  // We leave 15% safety buffer for paths and roof edges
  const usableRoofAreaSqM = roofAreaSqM * 0.85;
  
  // Calculate how many panel slots can physically fit in this roof area
  const totalPossibleSlots = Math.max(0, Math.floor(usableRoofAreaSqM / panelAreaSqM));
  
  const activePanels = Math.min(panelsCount, totalPossibleSlots > 0 ? totalPossibleSlots : panelsCount);

  // Utilization calculations either the calculated requirement or capped at total possible slots
  // Utilization calculation
  const totalUsedAreaSqM = activePanels * panelAreaSqM;
  const utilizationPct = roofAreaSqM > 0 ? Math.min(100, (totalUsedAreaSqM / roofAreaSqM) * 100) : 0;

  // Let's create a beautiful grid placement matrix
  // We'll arrange panels in a grid inside a bounding box
  // Let's decide columns and rows based on aspect ratio
  const gridColumns = totalPossibleSlots > 0 ? Math.ceil(Math.sqrt(totalPossibleSlots * 1.5)) : 4;
  const gridRows = totalPossibleSlots > 0 ? Math.ceil(totalPossibleSlots / gridColumns) : 2;

  // Generate individual panel coordinates for visual packing representation
  const panelsList = [];
  let renderedActive = 0;

  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridColumns; c++) {
      const idx = r * gridColumns + c;
      if (idx >= totalPossibleSlots && totalPossibleSlots > 0) break;
      
      const isActive = renderedActive < activePanels;
      if (isActive) renderedActive++;
      
      panelsList.push({
        id: idx,
        row: r,
        col: c,
        isActive
      });
    }
  }

  // Visual constraints for SVG
  const svgWidth = 400;
  const svgHeight = 240;
  const padding = 20;
  const roofW = svgWidth - padding * 2;
  const roofH = svgHeight - padding * 2;

  // Panel physical sizes inside grid slots
  const cellW = gridColumns > 0 ? roofW / gridColumns : 40;
  const cellH = gridRows > 0 ? roofH / gridRows : 40;

  // Sizing standard: make panels slightly smaller than the cell grid for borders/walkways
  const panelW = cellW * 0.85;
  const panelH = cellH * 0.85;
  const cellOffsetX = (cellW - panelW) / 2;
  const cellOffsetY = (cellH - panelH) / 2;

  return (
    <div className="relative w-full h-full bg-white border border-stone-200 shadow-glass-light rounded-3xl p-6 flex flex-col justify-between overflow-hidden transition-all duration-300">
      {/* Background radial soft light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-yellow-500/5 blur-3xl pointer-events-none" />

      {/* Title */}
      <div className="mb-4 z-10">
        <h3 className="text-sm font-bold text-stone-500 tracking-wider uppercase">Interactive Roof Layout</h3>
        <p className="text-xs text-stone-500 mt-1">2D schematic packing of solar panels in available space</p>
      </div>

      {/* Grid Layout SVG representation */}
      <div className="flex-1 flex items-center justify-center my-4 min-h-[220px] z-10 relative">
        {totalPossibleSlots === 0 ? (
          <div className="text-center text-stone-400 text-xs flex flex-col items-center justify-center py-8">
            <Grid className="w-10 h-10 text-stone-300 animate-pulse mb-3" />
            <p className="font-semibold text-stone-600">Awaiting roof area configuration...</p>
            <p className="text-[10px] text-stone-500 mt-1">Increase roof area to place panels visually</p>
          </div>
        ) : (
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full max-w-[360px] h-auto overflow-visible">
            {/* Roof Container boundary */}
            <rect
              x={padding}
              y={padding}
              width={roofW}
              height={roofH}
              rx="12"
              fill="#f5f5f4"
              stroke="#d6d3d1"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            {/* Soft grid lines inside the roof container representing walkway guidelines */}
            {Array.from({ length: gridColumns - 1 }).map((_, idx) => (
              <line
                key={`col-line-${idx}`}
                x1={padding + (idx + 1) * cellW}
                y1={padding}
                x2={padding + (idx + 1) * cellW}
                y2={svgHeight - padding}
                stroke="#e7e5e4"
                strokeWidth="1"
              />
            ))}
            {Array.from({ length: gridRows - 1 }).map((_, idx) => (
              <line
                key={`row-line-${idx}`}
                x1={padding}
                y1={padding + (idx + 1) * cellH}
                x2={svgWidth - padding}
                y2={padding + (idx + 1) * cellH}
                stroke="#e7e5e4"
                strokeWidth="1"
              />
            ))}

            {/* Individual Panels */}
            {panelsList.map((panel) => {
              const x = padding + panel.col * cellW + cellOffsetX;
              const y = padding + panel.row * cellH + cellOffsetY;

              return (
                <g key={`panel-${panel.id}`} className="transition-all duration-300">
                  {panel.isActive ? (
                    // ACTIVE SOLAR PANEL (Glossy blue cyber grid)
                    <>
                      <rect
                        x={x}
                        y={y}
                        width={panelW}
                        height={panelH}
                        rx="4"
                        fill="url(#activePanelGradient)"
                        stroke="#eab308"
                        strokeWidth="1.2"
                        className="cursor-pointer hover:stroke-yellow-300 transition-colors"
                        style={{ filter: 'drop-shadow(0 2px 4px rgba(234, 179, 8, 0.25))' }}
                      />
                      {/* Little solar lines cells internally */}
                      <line x1={x + panelW * 0.5} y1={y} x2={x + panelW * 0.5} y2={y + panelH} stroke="#d97706" strokeWidth="0.8" opacity="0.4" />
                      <line x1={x} y1={y + panelH * 0.5} x2={x + panelW} y2={y + panelH * 0.5} stroke="#d97706" strokeWidth="0.8" opacity="0.4" />
                    </>
                  ) : (
                    // EMPTY SPACE (dashed outline)
                    <rect
                      x={x}
                      y={y}
                      width={panelW}
                      height={panelH}
                      rx="4"
                      fill="#e7e5e4"
                      fillOpacity="0.3"
                      stroke="#a8a29e"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                      opacity="0.35"
                    />
                  )}
                </g>
              );
            })}

            {/* Gradients */}
            <defs>
              <linearGradient id="activePanelGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#eab308" />
                <stop offset="40%" stopColor="#b45309" />
                <stop offset="100%" stopColor="#1c1917" />
              </linearGradient>
            </defs>
          </svg>
        )}
      </div>

      {/* Details Bar and Progress Metrics */}
      <div className="grid grid-cols-3 gap-3 border-t border-stone-100 pt-4 mt-2 text-xs">
        <div className="flex flex-col">
          <span className="text-stone-500 font-medium">Panels Used</span>
          <span className="text-sm font-bold text-yellow-600 mt-0.5">{activePanels} / {totalPossibleSlots}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-stone-500 font-medium">Utilization</span>
          <span className="text-sm font-bold text-amber-600 mt-0.5">{utilizationPct.toFixed(1)}%</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-stone-500 font-medium">Empty Space</span>
          <span className="text-sm font-bold text-stone-700 mt-0.5">
            {unit === 'sqm'
              ? `${Math.max(0, roofAreaSqM - totalUsedAreaSqM).toFixed(1)} m²`
              : `${Math.max(0, (roofAreaSqM - totalUsedAreaSqM) * 10.7639).toFixed(1)} ft²`
            }
          </span>
        </div>
      </div>
    </div>
  );
};
