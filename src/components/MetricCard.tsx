/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  id?: string;
  title: string;
  value: string | number;
  subtext: string;
  icon: LucideIcon;
  iconColorClass?: string;
  statusBadge?: {
    text: string;
    type: 'success' | 'warning' | 'danger' | 'info';
  };
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  id,
  title,
  value,
  subtext,
  icon: Icon,
  iconColorClass = 'text-cyan-400',
  statusBadge,
  className = ''
}) => {
  return (
    <div
      id={id}
      className={`relative overflow-hidden bg-[#0d1117] rounded-xl border border-white/5 p-5 flex flex-col justify-between transition-all duration-300 hover:border-cyan-500/30 hover:shadow-[0_0_15px_rgba(34,211,238,0.15)] ${className}`}
    >
      {/* Aesthetic Top Ambient Light (Subtle border glow) */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-cyan-500/0 via-cyan-500/40 to-cyan-500/0 opacity-60"></div>
      
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-bold">
            {title}
          </span>
          <div className="p-2 rounded bg-white/5 border border-white/5 text-cyan-400">
            <Icon size={15} />
          </div>
        </div>

        <div className="text-2xl sm:text-3xl font-sans font-light tracking-tight text-white mb-2">
          {value}
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
        <span className="text-xs text-slate-500 line-clamp-1 font-sans">
          {subtext}
        </span>
        
        {statusBadge && (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-[3px] text-[10px] font-mono font-bold uppercase tracking-wider border ${
              statusBadge.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : statusBadge.type === 'warning'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                : statusBadge.type === 'danger'
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
            }`}
          >
            {statusBadge.text}
          </span>
        )}
      </div>
    </div>
  );
};
