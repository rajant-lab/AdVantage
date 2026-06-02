/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React from 'react';
import { Lightbulb, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';

interface InsightItem {
  title: string;
  body: string;
  type: 'warning' | 'positive' | 'neutral';
}

interface InsightsPanelProps {
  id?: string;
  insights: InsightItem[];
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ id, insights }) => {
  return (
    <div id={id} className="bg-[#0d1117] border border-white/5 rounded-2xl p-6 hover:border-cyan-500/30 transition-all duration-300 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-4">
        <Lightbulb className="text-amber-400" size={17} />
        <div>
          <span className="text-[10px] tracking-[0.2em] text-cyan-400 font-bold uppercase mb-0.5 block">Automated Engine Heuristics</span>
          <h3 className="text-base font-light text-white">Diagnostic Insights</h3>
        </div>
      </div>

      <div className="space-y-4">
        {insights.map((insight, index) => {
          const isWarning = insight.type === 'warning';
          const isPositive = insight.type === 'positive';
          
          return (
            <div
              key={`insight-${index}`}
              className={`p-4 rounded-xl border flex gap-3 transition-all duration-200 ${
                isWarning
                  ? 'bg-amber-500/5 border-amber-500/15 hover:border-amber-500/35 text-amber-200'
                  : isPositive
                  ? 'bg-emerald-500/5 border-emerald-500/15 hover:border-emerald-500/35 text-emerald-200'
                  : 'bg-white/5 border-white/5 hover:border-white/11 text-slate-200'
              }`}
            >
              <div className="mt-0.5 flex-shrink-0">
                {isWarning ? (
                  <AlertTriangle className="text-amber-450" size={15} />
                ) : isPositive ? (
                  <CheckCircle2 className="text-emerald-450" size={15} />
                ) : (
                  <HelpCircle className="text-cyan-400" size={15} />
                )}
              </div>

              <div>
                <dt className={`text-xs font-mono font-bold mb-1 uppercase tracking-wider ${
                  isWarning ? 'text-amber-400' : isPositive ? 'text-emerald-400' : 'text-cyan-400'
                }`}>
                  {insight.title}
                </dt>
                <dd className="text-xs leading-relaxed text-slate-400 font-sans">
                  {insight.body}
                </dd>
              </div>
            </div>
          );
        })}

        {insights.length === 0 && (
          <div className="text-center py-8 text-xs font-mono text-slate-500">
            No diagnostic anomalies detected. Keep tweaking controllers to trigger updates.
          </div>
        )}
      </div>
    </div>
  );
};
