/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Layers, HelpCircle, GraduationCap } from 'lucide-react';

interface SimulationHeaderProps {
  id?: string;
  totalConversions: number;
  deliveryEfficiency: number;
  onShowHelpToggle: () => void;
  showHelp: boolean;
}

export const SimulationHeader: React.FC<SimulationHeaderProps> = ({
  id,
  totalConversions,
  deliveryEfficiency,
  onShowHelpToggle,
  showHelp
}) => {
  return (
    <header id={id} className="relative z-10 w-full mb-8 pt-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded bg-white/5 border border-white/5 text-cyan-400">
              <Layers size={17} />
            </div>
            <h1 className="text-xl sm:text-2xl font-light tracking-tight text-white font-sans">
              Ads Measurement &amp; Delivery Engine
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed font-sans">
            Run programmatic advertising scenarios to measure cumulative delivery pacing, evaluate spend curve strategies, and audit multi-touch attribution distribution in real-time.
          </p>
        </div>

        {/* Global Summary Action Blocks */}
        <div className="flex items-center gap-3">
          <button
            onClick={onShowHelpToggle}
            className={`cursor-pointer px-3.5 py-1.5 rounded border text-xs font-sans transition-all duration-200 ${
              showHelp
                ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 font-bold shadow-[0_0_8px_rgba(34,211,238,0.2)]'
                : 'bg-[#161b22] border-white/10 text-slate-400 hover:text-slate-200'
            }`}
          >
            <GraduationCap size={14} />
            <span>{showHelp ? 'HIDE EXPLAINER' : 'SHOW GUIDE'}</span>
          </button>
        </div>
      </div>

      {/* Guide Card (An elegant educational segment on ad-tech rules) */}
      {showHelp && (
        <div className="mt-4 p-5 bg-[#0d1117] border border-white/5 rounded-2xl relative overflow-hidden transition-all duration-300 shadow-[0_4px_35px_rgba(0,0,0,0.5)]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl"></div>
          
          <h3 className="text-xs font-mono font-bold text-cyan-400 mb-4 uppercase tracking-[0.15em] flex items-center gap-1.5 ">
            📖 Presentation Operations Manual
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-400 leading-relaxed font-sans">
            <div className="space-y-1.5">
              <strong className="text-white block font-medium">1. Calibrate Delivery Pacing</strong>
              <p>
                Adjust the **Budget** and **Current Day** sliders. Look at the Spend Trajectory Graph. In the Controls Panel, toggle between **Even Pacing**, **Accelerated**, or **Lifetime-Optimized** profiles to demonstrate distinct, calculated ideal burn curves.
              </p>
            </div>
            <div className="space-y-1.5">
              <strong className="text-white block font-medium">2. Simulate Spend Deviations</strong>
              <p>
                Use the **Actual Spend** slider to create pacing discrepancies. Setting spend way ahead of target creates an **Over-spending** warning badge; setting it low yields an **Under-delivering** deficit alert with auto-diagnostic advice.
              </p>
            </div>
            <div className="space-y-1.5">
              <strong className="text-white block font-medium">4. Run Attribution Comparisons</strong>
              <p>
                Swap the **Attribution Model** selector. The Multi-Touch conversion credits (First-Touch, Last-Touch, Linear, Position-Based) instantly shift values across channels. Review individual conversions inside the **Client Journey Stream**.
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
