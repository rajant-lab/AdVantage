/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DeliveryStrategy = 'Accelerated' | 'Even' | 'Lifetime';

export type AttributionModel = 'First-Touch' | 'Last-Touch' | 'Linear' | 'Position-Based';

export interface CampaignParams {
  totalBudget: number;
  flightDurationDays: number;
  currentDay: number;
  deliveryStrategy: DeliveryStrategy;
  attributionModel: AttributionModel;
  
  // Custom metrics inputs
  targetImpressions: number;
  actualImpressions: number;
  targetClicks: number;
  actualClicks: number;
  actualSpend: number;
  
  // Conversions inputs
  conversionRate: number; // in percentage, e.g., 2.5%
  averageOrderValue: number; // in dollars, e.g., $120
}

export type ChannelType = 'Search' | 'Social' | 'Display' | 'Video' | 'Direct';

export interface Touchpoint {
  channel: ChannelType;
  timestamp: string; // Dynamic simulated date/time
}

export interface CustomerJourney {
  id: string;
  customerName: string;
  touchpoints: Touchpoint[];
  conversionValue: number;
  creditSplit: Record<string, number>; // Record of touchpoint index to credit fraction (0 to 1)
}

export type PacingStatusType = 'Under-delivering' | 'On-Track' | 'Over-spending';

export interface CalculationResults {
  pacingStatus: PacingStatusType;
  pacingDetails: string;
  idealCumulativeSpend: number;
  idealSpendPath: { day: number; spend: number }[];
  actualSpendPath: { day: number; spend: number }[];
  deliveryEfficiencyIndex: number;
  
  // Calculated KPIs
  ctr: number; // Click-Through Rate (%)
  cpc: number; // Cost Per Click ($)
  cpa: number; // Cost Per Acquisition ($)
  roas: number; // Return on Ad Spend (multiplier, e.g. 3.2x)
  conversionsCount: number;
  revenue: number;
  
  // Attributions
  attributionSummary: Record<ChannelType, { credits: number; conversionValue: number; cpa: number }>;
}
