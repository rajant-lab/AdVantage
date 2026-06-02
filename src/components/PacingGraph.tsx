/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, DollarSign, Activity } from 'lucide-react';

interface SpendPoint {
  day: number;
  spend: number;
}

interface PacingGraphProps {
  id?: string;
  totalBudget: number;
  flightDurationDays: number;
  currentDay: number;
  idealPath: SpendPoint[];
  actualPath: SpendPoint[];
  pacingStatus: string;
}

export const PacingGraph: React.FC<PacingGraphProps> = ({
  id,
  totalBudget,
  flightDurationDays,
  currentDay,
  idealPath,
  actualPath,
  pacingStatus
}) => {
  // Tooltip tracking state
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const svgWidth = 700;
  const svgHeight = 280;
  
  const marginLeft = 70;
  const marginRight = 30;
  const marginTop = 20;
  const marginBottom = 40;

  const chartWidth = svgWidth - marginLeft - marginRight;
  const chartHeight = svgHeight - marginTop - marginBottom;

  // Helper coordinate converters
  const getX = (d: number) => {
    if (flightDurationDays <= 1) return marginLeft;
    return marginLeft + ((d - 1) / (flightDurationDays - 1)) * chartWidth;
  };

  const getY = (spend: number) => {
    return svgHeight - marginBottom - (spend / totalBudget) * chartHeight;
  };

  // Build SVG Path strings
  let idealPathString = '';
  idealPath.forEach((pt, idx) => {
    const x = getX(pt.day);
    const y = getY(pt.spend);
    if (idx === 0) idealPathString += `M ${x} ${y}`;
    else idealPathString += ` L ${x} ${y}`;
  });

  // Split actual path into up-to-current (Solid actual) and projection (Dashed)
  let actualSolidPathString = '';
  let actualProjPathString = '';
  
  actualPath.forEach((pt, idx) => {
    const x = getX(pt.day);
    const y = getY(pt.spend);
    
    if (pt.day <= currentDay) {
      if (idx === 0) actualSolidPathString += `M ${x} ${y}`;
      else actualSolidPathString += ` L ${x} ${y}`;
    }
    
    // Begin projection path from currentDay
    if (pt.day >= currentDay) {
      if (pt.day === currentDay) {
        actualProjPathString += `M ${x} ${y}`;
      } else {
        actualProjPathString += ` L ${x} ${y}`;
      }
    }
  });

  // Shaded area under the actual solid path
  let actualFillPathString = '';
  if (actualPath.length > 0 && currentDay > 0) {
    const startX = getX(1);
    const startY = getY(0);
    actualFillPathString = `M ${startX} ${startY}`;
    
    for (let d = 1; d <= currentDay; d++) {
      const pt = actualPath[d - 1];
      if (pt) {
        actualFillPathString += ` L ${getX(pt.day)} ${getY(pt.spend)}`;
      }
    }
    
    actualFillPathString += ` L ${getX(currentDay)} ${startY} Z`;
  }

  // Draw Grid Lines on Y-axis (4 intervals)
  const yGridValues = [0, totalBudget * 0.25, totalBudget * 0.5, totalBudget * 0.75, totalBudget];
  const xGridTicks = Math.min(10, flightDurationDays);

  return (
    <div id={id} className="bg-[#0d1117] border border-white/5 rounded-2xl p-6 flex flex-col justify-between hover:border-cyan-500/30 transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1 px-1.5 rounded bg-white/5 text-cyan-400 border border-white/5 font-mono text-[9px] uppercase tracking-wider font-bold">
              Timeline Model
            </span>
            <h3 className="text-base font-light text-white">Cumulative Spend Trajectory</h3>
          </div>
          <p className="text-xs text-slate-500">Comparing ideal target spend route vector against simulated real pacing and projection burnoff.</p>
        </div>
        
        {/* Graph Legend */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-mono uppercase font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-slate-600 border-t border-dashed border-slate-500"></span>
            <span className="text-slate-500">Target Path</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.5)]"></span>
            <span className="text-cyan-400">Actual Spend</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-cyan-600/80 border-t border-dashed border-cyan-500/50"></span>
            <span className="text-cyan-600">Projection</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div className="relative w-full overflow-x-auto select-none">
        <svg 
          viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
          className="w-full min-w-[550px] overflow-visible"
        >
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="glowFilter" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>

          {/* Grid lines (Y) */}
          {yGridValues.map((val, idx) => {
            const y = getY(val);
            return (
              <g key={`y-grid-${idx}`}>
                <line 
                  x1={marginLeft} 
                  y1={y} 
                  x2={svgWidth - marginRight} 
                  y2={y} 
                  stroke="#334155" 
                  strokeWidth="1" 
                  strokeDasharray="4 4" 
                  opacity="0.25"
                />
                <text 
                  x={marginLeft - 10} 
                  y={y + 4} 
                  fill="#94a3b8" 
                  fontSize="10" 
                  fontFamily="monospace"
                  textAnchor="end"
                >
                  ${(val / 1000).toFixed(0)}k
                </text>
              </g>
            );
          })}

          {/* Time ticks (X) */}
          {Array.from({ length: xGridTicks }).map((_, idx) => {
            // Distribute ticks evenly across flight limit
            const dayNum = Math.round(1 + (idx / (xGridTicks - 1)) * (flightDurationDays - 1));
            const x = getX(dayNum);
            return (
              <g key={`x-grid-${idx}`}>
                <line 
                  x1={x} 
                  y1={svgHeight - marginBottom} 
                  x2={x} 
                  y2={marginTop} 
                  stroke="#334155" 
                  strokeWidth="1" 
                  strokeDasharray="4 4" 
                  opacity="0.15"
                />
                <text 
                  x={x} 
                  y={svgHeight - marginBottom + 16} 
                  fill="#94a3b8" 
                  fontSize="10" 
                  fontFamily="monospace"
                  textAnchor="middle"
                >
                  Day {dayNum}
                </text>
              </g>
            );
          })}

          {/* Shaded Area under Actual Spend */}
          {actualFillPathString && (
            <path d={actualFillPathString} fill="url(#areaGrad)" />
          )}

          {/* Target pacing curve: dashed line */}
          <path 
            d={idealPathString} 
            fill="none" 
            stroke="#64748b" 
            strokeWidth="1.5" 
            strokeDasharray="4 4" 
            opacity="0.8"
          />

          {/* Actual solid path */}
          {actualSolidPathString && (
            <path 
              d={actualSolidPathString} 
              fill="none" 
              stroke="#22d3ee" 
              strokeWidth="2.5" 
            />
          )}

          {/* Actual projection path: dashed */}
          {actualProjPathString && (
            <path 
              d={actualProjPathString} 
              fill="none" 
              stroke="#0891b2" 
              strokeWidth="2" 
              strokeDasharray="3 3" 
            />
          )}

          {/* Current Day vertical indicator */}
          <line 
            x1={getX(currentDay)} 
            y1={marginTop} 
            x2={getX(currentDay)} 
            y2={svgHeight - marginBottom} 
            stroke="#06b6d4" 
            strokeWidth="1.5"
            opacity="0.6"
          />

          {/* Dots & triggers for Interactive Hovers */}
          {idealPath.map((pt, idx) => {
            const x = getX(pt.day);
            const yIdeal = getY(pt.spend);
            const actualPt = actualPath[idx];
            const yActual = actualPt ? getY(actualPt.spend) : yIdeal;

            return (
              <g key={`interactive-node-${idx}`}>
                {/* Invisible wider hover pillar */}
                <rect
                  x={x - (chartWidth / flightDurationDays) / 2}
                  y={marginTop}
                  width={Math.max(10, chartWidth / flightDurationDays)}
                  height={chartHeight}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />

                {/* Draw hovered indicators */}
                {hoveredIndex === idx && (
                  <>
                    <circle cx={x} cy={yIdeal} r="4" fill="#94a3b8" />
                    {actualPt && (
                      <circle cx={x} cy={yActual} r="5" fill="#22d3ee" stroke="#0f172a" strokeWidth="1.5" />
                    )}
                  </>
                )}
              </g>
            );
          })}

          {/* Active point marker: Current Day */}
          {actualPath[currentDay - 1] && (
            <g>
              <circle 
                cx={getX(currentDay)} 
                cy={getY(actualPath[currentDay - 1].spend)} 
                r="7" 
                fill="#22d3ee" 
                className="animate-pulse"
              />
              <circle 
                cx={getX(currentDay)} 
                cy={getY(actualPath[currentDay - 1].spend)} 
                r="12" 
                fill="none" 
                stroke="#22d3ee" 
                strokeWidth="1" 
                opacity="0.4"
              />
            </g>
          )}
        </svg>

        {/* Dynamic Graph Inline Tooltip Panel */}
        {hoveredIndex !== null && idealPath[hoveredIndex] && (
          <div className="absolute top-[25px] left-[75px] bg-slate-950/95 border border-slate-800 rounded-xl p-3 shadow-2xl backdrop-blur-md pointer-events-none text-xs min-w-[200px] z-10 font-mono transition-all duration-150">
            <div className="flex items-center gap-1.5 text-slate-400 border-b border-slate-800 pb-1.5 mb-2">
              <Calendar size={12} className="text-cyan-400" />
              <span>Day {idealPath[hoveredIndex].day} of {flightDurationDays}</span>
            </div>
            
            <div className="space-y-1.5">
              <div className="flex justify-between items-center gap-4">
                <span className="text-slate-500">Target Spend:</span>
                <span className="text-white font-medium">${idealPath[hoveredIndex].spend.toLocaleString()}</span>
              </div>
              
              <div className="flex justify-between items-center gap-4">
                <span className="text-slate-500">Actual/Projected:</span>
                <span className="text-cyan-400 font-semibold">
                  ${actualPath[hoveredIndex]?.spend.toLocaleString() || 'N/A'}
                </span>
              </div>

              <div className="flex justify-between items-center gap-4 border-t border-slate-800/60 pt-1.5 mt-1.5">
                <span className="text-slate-500">Pace Offset:</span>
                {actualPath[hoveredIndex] ? (
                  (() => {
                    const diff = actualPath[hoveredIndex].spend - idealPath[hoveredIndex].spend;
                    const percent = idealPath[hoveredIndex].spend > 0 ? (diff / idealPath[hoveredIndex].spend) * 100 : 0;
                    const color = percent > 15 ? 'text-amber-400' : percent < -15 ? 'text-rose-400' : 'text-emerald-400';
                    return (
                      <span className={`${color} font-medium`}>
                        {diff >= 0 ? '+' : ''}{percent.toFixed(0)}%
                      </span>
                    );
                  })()
                ) : (
                  <span className="text-slate-400">-</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Under/Over indicator bar scale */}
      <div className="mt-4 pt-4 border-t border-slate-800/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-slate-400" />
          <span className="text-slate-500">Pacing Status:</span>
          <span className={`capitalize font-semibold ${
            pacingStatus === 'Over-spending' 
              ? 'text-amber-450' 
              : pacingStatus === 'Under-delivering' 
              ? 'text-rose-400' 
              : 'text-emerald-400'
          }`}>
            {pacingStatus}
          </span>
        </div>
        <div className="text-slate-400 text-right w-full md:w-auto">
          Hover plot lines to query daily budget progression.
        </div>
      </div>
    </div>
  );
};
