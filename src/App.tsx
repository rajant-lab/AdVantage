/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { CampaignParams } from './types';
import { runSimulation, generateInsights, generateMockJourneys } from './utils/simulation';
import { CampaignControls } from './components/CampaignControls';
import { MetricCard } from './components/MetricCard';
import { PacingGraph } from './components/PacingGraph';
import { InsightsPanel } from './components/InsightsPanel';
import { AttributionSection } from './components/AttributionSection';
import { SimulationHeader } from './components/SimulationHeader';

import {
  DollarSign,
  Eye,
  MousePointerClick,
  TrendingUp,
  Activity,
  Award,
  BookOpen,
  Layers,
  Sparkles,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

// Default / Initial campaign state parameters (Even paced healthy setup)
const DEFAULT_PARAMS: CampaignParams = {
  totalBudget: 150000,
  flightDurationDays: 30,
  currentDay: 15,
  deliveryStrategy: 'Even',
  attributionModel: 'Position-Based',
  targetImpressions: 4000000,
  actualImpressions: 2050000,
  targetClicks: 80000,
  actualClicks: 41000,
  actualSpend: 75500,
  conversionRate: 2.2, // 2.2% conversion rate
  averageOrderValue: 125 // $125 Average Order Value
};

// Fixed presets mapping
const PRESETS: Record<string, CampaignParams> = {
  balanced: {
    totalBudget: 150000,
    flightDurationDays: 30,
    currentDay: 15,
    deliveryStrategy: 'Even',
    attributionModel: 'Position-Based',
    targetImpressions: 4000000,
    actualImpressions: 2050000,
    targetClicks: 80000,
    actualClicks: 41000,
    actualSpend: 75500,
    conversionRate: 2.2,
    averageOrderValue: 125
  },
  exhausted: {
    totalBudget: 100000,
    flightDurationDays: 30,
    currentDay: 13,
    deliveryStrategy: 'Accelerated',
    attributionModel: 'First-Touch',
    targetImpressions: 3000000,
    actualImpressions: 1150000,
    targetClicks: 60000,
    actualClicks: 19000,
    actualSpend: 91000, // spent almost the full $100k budget in 13 days!
    conversionRate: 1.5,
    averageOrderValue: 85
  },
  deficit: {
    totalBudget: 220000,
    flightDurationDays: 45,
    currentDay: 20,
    deliveryStrategy: 'Lifetime',
    attributionModel: 'Last-Touch',
    targetImpressions: 6500000,
    actualImpressions: 1100000,
    targetClicks: 130000,
    actualClicks: 18000,
    actualSpend: 31000, // spending is very slow, under budget velocity
    conversionRate: 3.1,
    averageOrderValue: 140
  }
};

export default function App() {
  const [params, setParams] = useState<CampaignParams>(DEFAULT_PARAMS);
  const [showHelp, setShowHelp] = useState<boolean>(true);

  // Compute calculated values reactively when parameters update
  const results = useMemo(() => {
    return runSimulation(params);
  }, [params]);

  // Generate automated descriptive diagnostics report
  const insights = useMemo(() => {
    return generateInsights(params, results);
  }, [params, results]);

  // Build the underlying customer journey conversions feed
  const conversionJourneys = useMemo(() => {
    return generateMockJourneys(params.attributionModel, params.flightDurationDays, params.averageOrderValue);
  }, [params.attributionModel, params.flightDurationDays, params.averageOrderValue]);

  // Handler for custom updates
  const handleParamChange = (updated: Partial<CampaignParams>) => {
    setParams((prev) => {
      const merged = { ...prev, ...updated };
      
      // Ensure currentDay does not overshoot duration limit on adjustment
      if (merged.currentDay > merged.flightDurationDays) {
        merged.currentDay = merged.flightDurationDays;
      }
      // Ensure spent does not strictly exceed total budget capability
      if (merged.actualSpend > merged.totalBudget) {
        merged.actualSpend = merged.totalBudget;
      }

      return merged;
    });
  };

  const handleReset = () => {
    setParams(DEFAULT_PARAMS);
  };

  const handleLoadPreset = (name: string) => {
    const preset = PRESETS[name];
    if (preset) {
      setParams(preset);
    }
  };

  // Human-readable formatting helpers
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  const formatWithCents = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(val);
  };

  return (
    <div className="min-h-screen bg-[#02040a] text-slate-200 flex flex-col antialiased">
      {/* Dynamic Background Noise Accent (Subtle ambient radial blur) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400px] bg-gradient-to-b from-cyan-500/5 to-transparent rounded-full blur-3xl pointer-events-none z-0"></div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10 flex-grow flex flex-col justify-start">
        
        {/* Navigation & Header */}
        <SimulationHeader
          totalConversions={results.conversionsCount}
          deliveryEfficiency={results.deliveryEfficiencyIndex}
          onShowHelpToggle={() => setShowHelp(!showHelp)}
          showHelp={showHelp}
        />

        {/* Dynamic Presentation Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mt-2 items-start">
          
          {/* COLUMN 1: Left Parameter Control Console (4/12 width) */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="xl:col-span-4"
          >
            <CampaignControls
              params={params}
              onChange={handleParamChange}
              onReset={handleReset}
              onLoadPreset={handleLoadPreset}
            />
          </motion.div>

          {/* COLUMN 2: Right Results Cockpit (8/12 width) */}
          <div className="xl:col-span-8 space-y-6">
            
            {/* KPI Metrics Cards Scorecard Grid */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
            >
              <MetricCard
                title="Pacing Status"
                value={formatCurrency(params.actualSpend)}
                subtext={`Spend target: ${formatCurrency(results.idealCumulativeSpend)}`}
                icon={Activity}
                iconColorClass={
                  results.pacingStatus === 'Over-spending'
                    ? 'text-amber-400 bg-amber-950/20'
                    : results.pacingStatus === 'Under-delivering'
                    ? 'text-rose-400 bg-rose-950/20'
                    : 'text-emerald-400 bg-emerald-950/20'
                }
                statusBadge={{
                  text: results.pacingStatus,
                  type:
                    results.pacingStatus === 'Over-spending'
                      ? 'warning'
                      : results.pacingStatus === 'Under-delivering'
                      ? 'danger'
                      : 'success'
                }}
              />

              <MetricCard
                title="Delivery Efficiency Index"
                value={`${results.deliveryEfficiencyIndex}/100`}
                subtext="Evaluation vs campaign expectation standards"
                icon={Award}
                iconColorClass="text-cyan-400 bg-cyan-950/20"
                statusBadge={{
                  text: results.deliveryEfficiencyIndex >= 85 ? 'Optimized' : 'Calibrating',
                  type: results.deliveryEfficiencyIndex >= 85 ? 'success' : 'warning'
                }}
              />

              <MetricCard
                title="Return on Ad Spend (ROAS)"
                value={`${results.roas.toFixed(2)}x`}
                subtext={`Rev: ${formatCurrency(results.revenue)} from ${results.conversionsCount} sales`}
                icon={TrendingUp}
                iconColorClass="text-emerald-400 bg-emerald-900/10"
                statusBadge={{
                  text: results.roas > 1.0 ? 'Profitable' : 'Deficit',
                  type: results.roas > 1.0 ? 'success' : 'danger'
                }}
              />

              <MetricCard
                title="CTR (Click-Through Rate)"
                value={`${results.ctr.toFixed(2)}%`}
                subtext={`${(params.actualClicks / 1000).toFixed(1)}k clicks / ${(params.actualImpressions / 1000000).toFixed(2)}M imps`}
                icon={MousePointerClick}
                iconColorClass="text-indigo-400 bg-indigo-950/20"
                statusBadge={{
                  text: 'Core CTR',
                  type: 'info'
                }}
              />

              <MetricCard
                title="Cost Per Click (CPC)"
                value={formatWithCents(results.cpc)}
                subtext="Actual cost burned per user visit"
                icon={DollarSign}
                iconColorClass="text-blue-400 bg-blue-950/20"
                statusBadge={{
                  text: results.cpc < 2.0 ? 'Low CPC' : 'Standard',
                  type: results.cpc < 2.0 ? 'success' : 'info'
                }}
              />

              <MetricCard
                title="Cost Per Acquisition (CPA)"
                value={formatWithCents(results.cpa)}
                subtext="Spend average per finished purchase"
                icon={DollarSign}
                iconColorClass="text-purple-400 bg-purple-950/20"
                statusBadge={{
                  text: results.cpa < 100 ? 'In-Budget' : 'High Cost',
                  type: results.cpa < 100 ? 'success' : 'warning'
                }}
              />
            </motion.div>

            {/* Spend Graph Grid (Left 7-col equivalent) & Diagnostics Analysis Panel (Right 5-col equivalent) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="md:col-span-7"
              >
                <PacingGraph
                  totalBudget={params.totalBudget}
                  flightDurationDays={params.flightDurationDays}
                  currentDay={params.currentDay}
                  idealPath={results.idealSpendPath}
                  actualPath={results.actualSpendPath}
                  pacingStatus={results.pacingStatus}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="md:col-span-5 text-left"
              >
                <InsightsPanel insights={insights} />
              </motion.div>

            </div>

            {/* Bottom Multi-Touch Attribution report & Customer Journey list panel */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              <AttributionSection
                attributionModel={params.attributionModel}
                attributionSummary={results.attributionSummary}
                journeys={conversionJourneys}
              />
            </motion.div>

          </div>

        </div>

      </div>

      {/* Immersive Footer */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-12 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-slate-500 gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-slate-400">ENGINE VORTEX v4.28 ACTIVE</span>
        </div>
        <span>Ads Measurement & Delivery Engine • Presentation Command Center</span>
        <span>Interactive Simulation Sandbox</span>
      </footer>
    </div>
  );
}

