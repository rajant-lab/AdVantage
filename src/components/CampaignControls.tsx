/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CampaignParams, DeliveryStrategy, AttributionModel } from '../types';
import { Sliders, RefreshCw, Zap, TrendingUp, HelpCircle } from 'lucide-react';

interface CampaignControlsProps {
  id?: string;
  params: CampaignParams;
  onChange: (updated: Partial<CampaignParams>) => void;
  onReset: () => void;
  onLoadPreset: (presetName: string) => void;
}

export const CampaignControls: React.FC<CampaignControlsProps> = ({
  id,
  params,
  onChange,
  onReset,
  onLoadPreset
}) => {
  const formatDollar = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleSliderChange = (field: keyof CampaignParams, value: number) => {
    let update: Partial<CampaignParams> = { [field]: value };
    
    // Safety corrections
    if (field === 'flightDurationDays') {
      if (params.currentDay > value) {
        update.currentDay = value;
      }
    } else if (field === 'totalBudget') {
      if (params.actualSpend > value) {
        update.actualSpend = value;
      }
    }
    
    onChange(update);
  };

  return (
    <div id={id} className="bg-[#0a0c14] border border-white/10 rounded-2xl p-6 flex flex-col justify-between hover:border-cyan-500/30 hover:shadow-[0_0_15px_rgba(34,211,238,0.1)] transition-all duration-300">
      
      {/* Controls Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.2em] text-cyan-400 font-bold uppercase mb-0.5">Control Terminal</span>
          <h3 className="text-lg font-light text-white">Campaign Config</h3>
        </div>
        <button
          onClick={onReset}
          className="p-1.5 px-2.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-slate-350 hover:text-white transition-all text-xs flex items-center gap-1 cursor-pointer font-mono font-medium"
          title="Reset Parameters"
        >
          <RefreshCw size={11} className="text-cyan-400 animate-spin-slow" />
          <span>RESET</span>
        </button>
      </div>

      {/* Presentation Presets */}
      <div className="mb-6 p-3 rounded-lg bg-[#161b22]/40 border border-white/5">
        <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-2">
          Demo Scenarios
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            onClick={() => onLoadPreset('balanced')}
            className={`px-1 py-1.5 rounded border text-[10px] text-center cursor-pointer font-medium transition-all ${
              params.deliveryStrategy === 'Even' && params.totalBudget === 150000
                ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.2)]'
                : 'bg-[#161b22] border-white/10 text-slate-400 hover:text-white hover:border-white/20'
            }`}
          >
            📊 Optimal
          </button>
          <button
            onClick={() => onLoadPreset('exhausted')}
            className={`px-1 py-1.5 rounded border text-[10px] text-center cursor-pointer font-medium transition-all ${
              params.deliveryStrategy === 'Accelerated'
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.2)]'
                : 'bg-[#161b22] border-white/10 text-slate-400 hover:text-white hover:border-white/20'
            }`}
          >
            ⚡ Burnout
          </button>
          <button
            onClick={() => onLoadPreset('deficit')}
            className={`px-1 py-1.5 rounded border text-[10px] text-center cursor-pointer font-medium transition-all ${
              params.deliveryStrategy === 'Lifetime' && params.actualSpend === 31000
                ? 'bg-rose-500/10 border-rose-500/40 text-rose-400 shadow-[0_0_8px_rgba(239,68,68,0.2)]'
                : 'bg-[#161b22] border-white/10 text-slate-400 hover:text-white hover:border-white/20'
            }`}
          >
            ⚠️ Reach Def
          </button>
        </div>
      </div>

      {/* Main Form Fields */}
      <div className="space-y-5">
        
        {/* Total Budget & Flight Days */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-[10px] font-mono uppercase text-slate-500 mb-1 font-bold">
              <span>Budget</span>
              <span className="text-cyan-400">${params.totalBudget.toLocaleString()}</span>
            </div>
            <div className="relative">
              <span className="absolute left-2.5 top-2 text-xs text-slate-500 font-mono">$</span>
              <input
                type="number"
                value={params.totalBudget}
                onChange={(e) => handleSliderChange('totalBudget', Math.max(1000, Number(e.target.value)))}
                className="w-full pl-5 pr-1.5 py-1 bg-[#161b22] border border-white/10 rounded text-xs font-mono text-cyan-400 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <input
              type="range"
              min="10000"
              max="500000"
              step="5000"
              value={params.totalBudget}
              onChange={(e) => handleSliderChange('totalBudget', Number(e.target.value))}
              className="w-full mt-2 accent-cyan-400 cursor-pointer h-1 relative"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] font-mono uppercase text-slate-500 mb-1 font-bold">
              <span>Duration</span>
              <span className="text-cyan-400">{params.flightDurationDays}d</span>
            </div>
            <input
              type="number"
              value={params.flightDurationDays}
              onChange={(e) => handleSliderChange('flightDurationDays', Math.max(2, Number(e.target.value)))}
              className="w-full px-2.5 py-1 bg-[#161b22] border border-white/10 rounded text-xs font-mono text-cyan-400 focus:outline-none focus:border-cyan-500"
            />
            <input
              type="range"
              min="5"
              max="90"
              step="1"
              value={params.flightDurationDays}
              onChange={(e) => handleSliderChange('flightDurationDays', Number(e.target.value))}
              className="w-full mt-2 accent-cyan-400 cursor-pointer h-1"
            />
          </div>
        </div>

        {/* Current Day Progress slider */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-sans text-slate-400">
              Current Day of Flight
            </label>
            <span className="text-xs font-mono text-cyan-400 font-semibold bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
              Day {params.currentDay} / {params.flightDurationDays}
            </span>
          </div>
          <input
            type="range"
            min="1"
            max={params.flightDurationDays}
            step="1"
            value={params.currentDay}
            onChange={(e) => handleSliderChange('currentDay', Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer h-1"
          />
        </div>

        {/* Strategy and Attribution Selection */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-500 mb-2 font-bold tracking-wide">
              Delivery Strategy
            </label>
            <div className="flex flex-col gap-1.5">
              {(['Even', 'Accelerated', 'Lifetime'] as DeliveryStrategy[]).map((st) => (
                <button
                  key={st}
                  onClick={() => onChange({ deliveryStrategy: st })}
                  className={`w-full py-1.5 px-3 text-left rounded text-xs font-sans cursor-pointer border transition-all ${
                    params.deliveryStrategy === st
                      ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 font-medium'
                      : 'bg-[#161b22]/60 border-white/5 text-slate-350 hover:bg-[#161b22]/90 hover:border-white/10'
                  }`}
                >
                  {st === 'Even' ? '⚖️ Even Pacing' : st === 'Accelerated' ? '⚡ Accelerated' : '📈 Lifetime-Opt'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-500 mb-2 font-bold tracking-wide">
              Attribution Model
            </label>
            <select
              value={params.attributionModel}
              onChange={(e) => onChange({ attributionModel: e.target.value as AttributionModel })}
              className="w-full py-1.5 px-2 bg-[#161b22] border border-white/10 rounded text-xs text-slate-300 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="First-Touch">First-Touch</option>
              <option value="Last-Touch">Last-Touch</option>
              <option value="Linear">Linear</option>
              <option value="Position-Based">Position-Based (40/20/40)</option>
            </select>
            <div className="mt-2 text-[10px] text-slate-400 font-sans leading-relaxed p-2.5 rounded bg-[#161b22]/30 border border-white/5">
              {params.attributionModel === 'First-Touch' && 'Attributes 100% credit to the initial brand impression.'}
              {params.attributionModel === 'Last-Touch' && 'Attributes 100% credit to the ultimate lead generator click.'}
              {params.attributionModel === 'Linear' && 'Spreads credit equally across all touch channels.'}
              {params.attributionModel === 'Position-Based' && 'Gives 40% initial, 40% final, shares remainder in middle.'}
            </div>
          </div>
        </div>

        {/* Target vs Actual metrics group */}
        <div className="pt-4 border-t border-white/5 space-y-4">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block">
            Metric Calibration (Expected vs Actual)
          </span>

          {/* Spend calibration */}
          <div>
            <div className="flex justify-between text-xs mb-1 font-sans">
              <span className="text-slate-400">Actual Spend (Cumulative)</span>
              <span className="font-mono text-cyan-400 font-medium">{formatDollar(params.actualSpend)}</span>
            </div>
            <input
              type="range"
              min="0"
              max={params.totalBudget}
              step="1000"
              value={params.actualSpend}
              onChange={(e) => handleSliderChange('actualSpend', Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1"
            />
          </div>

          {/* Impressions calibration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1 font-bold">
                Target Impressions
              </label>
              <input
                type="number"
                value={params.targetImpressions}
                onChange={(e) => handleSliderChange('targetImpressions', Math.max(100, Number(e.target.value)))}
                className="w-full px-2.5 py-1 bg-[#161b22] border border-white/10 rounded text-xs font-mono text-cyan-400 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1 font-bold">
                Actual Impressions
              </label>
              <input
                type="number"
                value={params.actualImpressions}
                onChange={(e) => handleSliderChange('actualImpressions', Math.max(100, Number(e.target.value)))}
                className="w-full px-2.5 py-1 bg-[#161b22] border border-white/10 rounded text-xs font-mono text-cyan-400 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Clicks calibration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1 font-bold">
                Target Clicks
              </label>
              <input
                type="number"
                value={params.targetClicks}
                onChange={(e) => handleSliderChange('targetClicks', Math.max(10, Number(e.target.value)))}
                className="w-full px-2.5 py-1 bg-[#161b22] border border-white/10 rounded text-xs font-mono text-cyan-400 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-500 mb-1 font-bold">
                Actual Clicks
              </label>
              <input
                type="number"
                value={params.actualClicks}
                onChange={(e) => handleSliderChange('actualClicks', Math.max(10, Number(e.target.value)))}
                className="w-full px-2.5 py-1 bg-[#161b22] border border-white/10 rounded text-xs font-mono text-cyan-400 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Funnel conversion Rate and AOV */}
        <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between items-center mb-1 text-[10px] font-mono uppercase text-slate-500 font-bold">
              <span>Conversion Rate</span>
              <span className="font-mono text-cyan-400 font-medium">{params.conversionRate.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="15"
              step="0.1"
              value={params.conversionRate}
              onChange={(e) => handleSliderChange('conversionRate', Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1 text-[10px] font-mono uppercase text-slate-500 font-bold">
              <span>Order Value (AOV)</span>
              <span className="font-mono text-cyan-400 font-medium">${params.averageOrderValue}</span>
            </div>
            <input
              type="range"
              min="10"
              max="300"
              step="5"
              value={params.averageOrderValue}
              onChange={(e) => handleSliderChange('averageOrderValue', Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1"
            />
          </div>
        </div>

      </div>
    </div>
  );
};
