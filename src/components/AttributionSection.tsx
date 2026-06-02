/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { CustomerJourney, ChannelType, AttributionModel } from '../types';
import { Network, Search, Filter, Layers, Users, TrendingUp, DollarSign } from 'lucide-react';

interface AttributionSectionProps {
  id?: string;
  attributionModel: AttributionModel;
  attributionSummary: Record<ChannelType, { credits: number; conversionValue: number; cpa: number }>;
  journeys: CustomerJourney[];
}

export const AttributionSection: React.FC<AttributionSectionProps> = ({
  id,
  attributionModel,
  attributionSummary,
  journeys
}) => {
  const [filterChannel, setFilterChannel] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [journeyTypeFilter, setJourneyTypeFilter] = useState<'ALL' | 'MULTI' | 'SINGLE'>('ALL');

  // Channel UI helper colors
  const getChannelStyle = (channel: ChannelType) => {
    switch (channel) {
      case 'Search':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Social':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Display':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Video':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Direct':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  // Filter journeys list for interactive list view
  const filteredJourneys = useMemo(() => {
    return journeys.filter(j => {
      // 1. Search Query filter
      const matchesSearch = j.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            j.id.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;

      // 2. Channel occurrence filter
      if (filterChannel !== 'ALL') {
        const hasChannel = j.touchpoints.some(tp => tp.channel === filterChannel);
        if (!hasChannel) return false;
      }

      // 3. Multi-touch vs Single-touch filter
      if (journeyTypeFilter === 'MULTI') {
        return j.touchpoints.length > 1;
      }
      if (journeyTypeFilter === 'SINGLE') {
        return j.touchpoints.length === 1;
      }

      return true;
    });
  }, [journeys, searchQuery, filterChannel, journeyTypeFilter]);

  // Find max credit to scale progress bars relatively
  const maxCreditVal = useMemo(() => {
    const vals = Object.values(attributionSummary).map((s: any) => s.credits);
    return Math.max(...vals, 1);
  }, [attributionSummary]);

  return (
    <div id={id} className="bg-[#0d1117] border border-white/5 rounded-2xl p-6 hover:border-cyan-500/30 transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-6 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      
      {/* LEFT COLUMN: Aggregated Channel Credit Share (5 cols) */}
      <div className="lg:col-span-5 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/5 pb-6 lg:pb-0 lg:pr-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Network className="text-purple-400" size={17} />
            <h3 className="text-base font-light text-white">Channel Attribution Model</h3>
          </div>
          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            Credits allocated dynamically across channels using <span className="text-cyan-400 font-mono font-bold uppercase tracking-wider">{attributionModel}</span> rules.
          </p>
 
          <div className="space-y-3">
            {(Object.keys(attributionSummary) as ChannelType[]).map((channel) => {
              const data = attributionSummary[channel];
              const percentageOfMax = (data.credits / maxCreditVal) * 100;
              
              return (
                <div key={channel} className="p-3 bg-[#161b22]/30 rounded border border-white/5 hover:bg-[#161b22]/60 transition-all duration-150">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border uppercase tracking-widest ${getChannelStyle(channel)}`}>
                      {channel}
                    </span>
                    <div className="text-right">
                      <span className="text-xs font-semibold font-mono text-cyan-400">
                        {data.credits.toFixed(1)} <span className="text-[10px] font-normal text-slate-500 font-sans uppercase">conv</span>
                      </span>
                    </div>
                  </div>
 
                  {/* Progressive Bar */}
                  <div className="w-full h-1 bg-[#161b22] rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        channel === 'Search' ? 'bg-blue-500' :
                        channel === 'Social' ? 'bg-purple-500' :
                        channel === 'Display' ? 'bg-amber-500' :
                        channel === 'Video' ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${percentageOfMax}%` }}
                    />
                  </div>
 
                  {/* Financial Metrics */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-500 pt-1">
                    <div className="flex items-center gap-1">
                      <DollarSign size={9} className="text-slate-600" />
                      <span>Value: <strong className="text-slate-450">${data.conversionValue.toLocaleString()}</strong></span>
                    </div>
                    <div className="flex items-center gap-1 text-right justify-end">
                      <TrendingUp size={9} className="text-slate-600" />
                      <span>CPA: <strong className="text-slate-450">${data.cpa.toFixed(0)}</strong></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
 
        <div className="mt-4 pt-4 border-t border-white/5 text-[10px] font-mono text-slate-500 leading-relaxed uppercase tracking-wide">
          💡 <strong className="text-slate-400">Tactical:</strong> adjust attribution criteria models above to inspect weight offsets instantly.
        </div>
      </div>
 
      {/* RIGHT COLUMN: Journey Analyzer Simulator (7 cols) */}
      <div className="lg:col-span-7 flex flex-col justify-between">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Users className="text-cyan-400" size={16} />
              <h4 className="text-sm font-sans font-light text-white">Conversion Pathways Stream</h4>
            </div>
 
            {/* Journey Depth Selector (Single vs Multi) */}
            <div className="flex bg-[#161b22] p-0.5 rounded border border-white/15 text-[10px] font-mono">
              <button
                onClick={() => setJourneyTypeFilter('ALL')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${journeyTypeFilter === 'ALL' ? 'bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/30' : 'text-slate-450 hover:text-slate-200'}`}
              >
                All
              </button>
              <button
                onClick={() => setJourneyTypeFilter('MULTI')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${journeyTypeFilter === 'MULTI' ? 'bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/30' : 'text-slate-450 hover:text-slate-200'}`}
              >
                Multi
              </button>
              <button
                onClick={() => setJourneyTypeFilter('SINGLE')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-all ${journeyTypeFilter === 'SINGLE' ? 'bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/30' : 'text-slate-450 hover:text-slate-200'}`}
              >
                Direct
              </button>
            </div>
          </div>
 
          {/* Interactive Search & Channels Filter Sub-Bar */}
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 text-slate-500" size={11} />
              <input
                type="text"
                placeholder="Search conversions (e.g., Emma, CONV-1004)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-7 pr-3 py-1.5 bg-[#161b22] border border-white/10 rounded text-xs font-sans text-cyan-400 placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:shadow-[0_0_8px_rgba(34,211,238,0.2)]"
              />
            </div>
 
            <div className="flex items-center gap-1.5">
              <Filter size={11} className="text-slate-500" />
              <select
                value={filterChannel}
                onChange={(e) => setFilterChannel(e.target.value)}
                className="py-1.5 px-2 bg-[#161b22] border border-white/10 rounded text-xs font-sans text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Touchpoints</option>
                <option value="Search">Has Search</option>
                <option value="Social">Has Social</option>
                <option value="Display">Has Display</option>
                <option value="Video">Has Video</option>
                <option value="Direct">Has Direct</option>
              </select>
            </div>
          </div>
 
          {/* Scrollable Journeys Feed */}
          <div className="h-[280px] overflow-y-auto pr-1 space-y-2 border border-white/5 rounded-xl p-2 bg-[#161b22]/10 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            {filteredJourneys.map((j) => (
              <div key={j.id} className="p-3 bg-[#161b22]/30 border border-white/5 rounded hover:border-cyan-500/20 hover:bg-[#161b22]/50 transition-all text-xs flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-slate-500">{j.id}</span>
                    <strong className="text-slate-200 text-xs font-sans font-medium">{j.customerName}</strong>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-cyan-950/40 text-cyan-400 border border-cyan-800/20">
                      ${j.conversionValue}
                    </span>
                  </div>
 
                  {/* Horizontally flowing steps chronology */}
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] font-sans">
                    {j.touchpoints.map((tp, tpIdx) => {
                      const credit = j.creditSplit[tpIdx] || 0;
                      return (
                        <div key={tpIdx} className="flex items-center gap-1">
                          {tpIdx > 0 && <span className="text-slate-600">➔</span>}
                          <span
                            className={`px-1.5 py-0.5 rounded border text-[9px] ${getChannelStyle(tp.channel)} flex items-center gap-1 font-mono uppercase font-bold`}
                            title={tp.timestamp}
                          >
                            <span>{tp.channel}</span>
                            {credit > 0 && (
                              <span className="bg-white/10 text-[9px] px-1 rounded font-mono font-bold text-white">
                                {(credit * 100).toFixed(0)}%
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
 
                <div className="text-right border-t sm:border-t-0 border-white/5 pt-2 sm:pt-0">
                  <span className="text-[9px] text-slate-500 font-mono block uppercase tracking-wider font-bold mb-1">Split Weights</span>
                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1.5">
                    {j.touchpoints.map((tp, idx) => {
                      const credValue = j.creditSplit[idx] || 0;
                      if (credValue <= 0) return null;
                      return (
                        <span key={idx} className="text-[10px] font-mono text-cyan-400">
                          {tp.channel}: {(credValue * 100).toFixed(0)}%
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
 
            {filteredJourneys.length === 0 && (
              <div className="text-center py-12 text-xs font-mono text-slate-500">
                No customer paths match active criteria filters.
              </div>
            )}
          </div>
        </div>
 
        {/* Counter of search results */}
        <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs font-mono text-slate-500 text-right uppercase tracking-wider">
          <span>Viewing {filteredJourneys.length} of {journeys.length} Paths</span>
          <span className="text-[10px] text-cyan-400 font-bold">Live Stream</span>
        </div>
      </div>
 
    </div>
  );
};
