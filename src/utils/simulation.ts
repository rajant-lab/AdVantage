/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CampaignParams,
  CalculationResults,
  CustomerJourney,
  ChannelType,
  PacingStatusType,
  DeliveryStrategy
} from '../types';

// Deterministic seedable lists for 100 mock customer journeys
const FIRST_NAMES = [
  'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Oliver', 'Sophia', 'Elijah', 'Isabella', 'James',
  'Mia', 'Benjamin', 'Charlotte', 'Lucas', 'Amelia', 'Alexander', 'Harper', 'Mason', 'Evelyn', 'Michael',
  'Abigail', 'Ethan', 'Emily', 'Daniel', 'Elizabeth', 'Henry', 'Sofia', 'Jackson', 'Avery', 'Sebastian',
  'Ella', 'Jack', 'Madison', 'Wyatt', 'Scarlett', 'Julian', 'Victoria', 'Owen', 'Aria', 'Levi',
  'Grace', 'Gabriel', 'Chloe', 'Matthew', 'Camila', 'Leo', 'Penelope', 'Lincoln', 'Riley', 'David'
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'
];

const CHANNELS: ChannelType[] = ['Search', 'Social', 'Display', 'Video', 'Direct'];

// Helper to generate a stable mock dataset of 100 conversions
export function generateMockJourneys(
  model: string,
  flightDuration: number,
  averageOrderValue: number
): CustomerJourney[] {
  const journeys: CustomerJourney[] = [];

  for (let i = 0; i < 100; i++) {
    const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    const customerName = `${firstName} ${lastName}`;

    // Determine channels for this customer (varying lengths from 1 to 4 touchpoints)
    const journeyLength = (i % 4) + 1; // 1, 2, 3, or 4 steps
    const touchpoints: { channel: ChannelType; timestamp: string }[] = [];

    // Simulate dates based on index
    const purchaseDay = Math.max(1, Math.min(flightDuration, (i * 7) % (flightDuration + 1)));
    
    for (let t = 0; t < journeyLength; t++) {
      // Create a progression of touchpoints
      // e.g. Early display click -> social engagement -> Search/Direct convert
      let channel: ChannelType = 'Display';
      if (t === journeyLength - 1) {
        // Last touch is often Search or Direct
        channel = i % 3 === 0 ? 'Search' : (i % 5 === 0 ? 'Direct' : 'Social');
      } else if (t === 0) {
        // First touch is often Display or Video
        channel = i % 2 === 0 ? 'Display' : 'Video';
      } else {
        channel = CHANNELS[(i + t) % CHANNELS.length];
      }

      // Hour of simulated touchpoint
      const hour = (10 + (i * t) % 12).toString().padStart(2, '0');
      const minute = ((i + t * 15) % 60).toString().padStart(2, '0');
      
      touchpoints.push({
        channel,
        timestamp: `Day ${purchaseDay - (journeyLength - 1 - t) > 0 ? purchaseDay - (journeyLength - 1 - t) : 1} at ${hour}:${minute} PM`,
      });
    }

    // Dynamic price variation around AOV
    const valueVariation = 0.7 + (i % 10) * 0.06; // 70% to 130%
    const conversionValue = Math.round(averageOrderValue * valueVariation);

    // Calculate credit distribution based on attribution model
    const creditSplit: Record<string, number> = {};
    const len = touchpoints.length;

    if (model === 'First-Touch') {
      touchpoints.forEach((_, idx) => {
        creditSplit[idx] = idx === 0 ? 1 : 0;
      });
    } else if (model === 'Last-Touch') {
      touchpoints.forEach((_, idx) => {
        creditSplit[idx] = idx === len - 1 ? 1 : 0;
      });
    } else if (model === 'Linear') {
      touchpoints.forEach((_, idx) => {
        creditSplit[idx] = 1 / len;
      });
    } else if (model === 'Position-Based') {
      if (len === 1) {
        creditSplit[0] = 1;
      } else if (len === 2) {
        creditSplit[0] = 0.5;
        creditSplit[1] = 0.5;
      } else {
        touchpoints.forEach((_, idx) => {
          if (idx === 0) {
            creditSplit[idx] = 0.4;
          } else if (idx === len - 1) {
            creditSplit[idx] = 0.4;
          } else {
            creditSplit[idx] = 0.2 / (len - 2);
          }
        });
      }
    }

    journeys.push({
      id: `CONV-${1000 + i}`,
      customerName,
      touchpoints,
      conversionValue,
      creditSplit,
    });
  }

  return journeys;
}

// Calculate the simulated outcomes
export function runSimulation(params: CampaignParams): CalculationResults {
  const {
    totalBudget,
    flightDurationDays: duration,
    currentDay,
    deliveryStrategy,
    attributionModel,
    targetImpressions,
    actualImpressions,
    targetClicks,
    actualClicks,
    actualSpend,
    conversionRate,
    averageOrderValue
  } = params;

  // Let's compute Ideal Cumulative Spend for currentDay based on the Delivery Strategy
  let idealCumulativeSpend = 0;
  const idealSpendPath: { day: number; spend: number }[] = [];
  const actualSpendPath: { day: number; spend: number }[] = [];

  // Generate complete timelines
  for (let d = 1; d <= duration; d++) {
    let dayIdealProgress = 0;
    
    if (deliveryStrategy === 'Even') {
      // Linear progression
      dayIdealProgress = d / duration;
    } else if (deliveryStrategy === 'Accelerated') {
      // Front-loaded curve (95% spent by day 60% of flight)
      // Represented by an exponential deceleration or root curve
      dayIdealProgress = Math.min(1, Math.pow(d / duration, 0.4));
    } else if (deliveryStrategy === 'Lifetime') {
      // S-curve model: starts slower, accelerates, and tapers off as inventory optimizes
      const x = (d / duration - 0.5) * 6; // Range [-3, 3]
      const sigmoid = 1 / (1 + Math.exp(-x));
      // Tweak endpoints slightly to start at exactly 0 and end near 1
      const zeroSig = 1 / (1 + Math.exp(3));
      const oneSig = 1 / (1 + Math.exp(-3));
      dayIdealProgress = (sigmoid - zeroSig) / (oneSig - zeroSig);
    }
    
    idealSpendPath.push({
      day: d,
      spend: Math.round(totalBudget * dayIdealProgress)
    });
  }

  // Find Ideal Spend on the current day
  idealCumulativeSpend = idealSpendPath[currentDay - 1]?.spend || totalBudget;

  // Generate Actual spend path up to currentDay, and project onwards
  const actualRate = actualSpend / currentDay; // Spent per day
  
  for (let d = 1; d <= duration; d++) {
    if (d <= currentDay) {
      // Actual path (wandering linearly behind or ahead of actualSpent)
      // Adding a small deterministic waiver so it looks organic and lifelike
      const wave = Math.sin(d * 0.8) * (actualSpend * 0.03); 
      const interpSpend = (d / currentDay) * actualSpend + wave;
      actualSpendPath.push({
        day: d,
        spend: Math.round(Math.max(0, Math.min(totalBudget, interpSpend)))
      });
    } else {
      // Future Projection path: continue at actualRate, flatline once budget is exhausted
      const projectedAccum = actualSpend + actualRate * (d - currentDay);
      actualSpendPath.push({
        day: d,
        spend: Math.round(Math.max(0, Math.min(totalBudget, projectedAccum)))
      });
    }
  }

  // Pacing status determination
  let pacingStatus: PacingStatusType = 'On-Track';
  let pacingDetails = '';
  
  const budgetRatio = actualSpend / idealCumulativeSpend;
  if (budgetRatio > 1.15) {
    pacingStatus = 'Over-spending';
    pacingDetails = `Campaign budget is burn-heavy. Spending is ${(budgetRatio * 100 - 100).toFixed(0)}% ahead of the target plan.`;
  } else if (budgetRatio < 0.85) {
    pacingStatus = 'Under-delivering';
    pacingDetails = `Campaign is missing reach expectations. Under-running the delivery pacing script by ${(100 - budgetRatio * 100).toFixed(0)}%.`;
  } else {
    pacingStatus = 'On-Track';
    pacingDetails = `Pacing aligns very closely with planned pacing budget targets (${(budgetRatio * 100).toFixed(0)}% pacing velocity).`;
  }

  // Calculate Delivery Efficiency Index (DEI)
  // Metrics accuracy score compared to targets. Normalized based on Day Progress.
  const idealImps = (currentDay / duration) * targetImpressions;
  const idealClicks = (currentDay / duration) * targetClicks;
  const idealSpend = idealCumulativeSpend;

  const impRatio = idealImps > 0 ? actualImpressions / idealImps : 1;
  const clkRatio = idealClicks > 0 ? actualClicks / idealClicks : 1;
  const spdRatio = idealSpend > 0 ? actualSpend / idealSpend : 1;

  // Efficiency score based on absolute deviation from target (capped at 1)
  const scoreImp = Math.max(0, 1 - Math.abs(1 - impRatio) * 0.7);
  const scoreClk = Math.max(0, 1 - Math.abs(1 - clkRatio) * 0.7);
  // Spend deviation weight is less punishing, but still affects optimal scoring
  const scoreSpd = Math.max(0, 1 - Math.abs(1 - spdRatio) * 0.5);

  const deliveryEfficiencyIndex = Math.round(((scoreImp + scoreClk + scoreSpd) / 3) * 100);

  // Standard Ad KPIs based on actual campaign metrics
  const ctr = actualImpressions > 0 ? (actualClicks / actualImpressions) * 100 : 0;
  const cpc = actualClicks > 0 ? actualSpend / actualClicks : 0;

  // Let's make conversions scale with click volume and the conversionRate slider!
  // Conversions = Clicks * Conversion Rate.
  // Conversions is the count. Let's say:
  const conversionsCount = Math.round(actualClicks * (conversionRate / 100));
  const cpa = conversionsCount > 0 ? actualSpend / conversionsCount : 0;

  // Total conversions revenue
  const revenue = conversionsCount * averageOrderValue;
  const roas = actualSpend > 0 ? revenue / actualSpend : 0;

  // 100 Customer journeys represent our base 100 conversions.
  // Let's map how the credits apply to our channels, and scale to conversionsCount!
  // Calculate total credits accrued by channel on the mock dataset (which sums to exactly 100 credits overall).
  const baselineJourneys = generateMockJourneys(attributionModel, duration, averageOrderValue);
  
  const channelCredits: Record<ChannelType, number> = {
    Search: 0,
    Social: 0,
    Display: 0,
    Video: 0,
    Direct: 0
  };

  baselineJourneys.forEach(journey => {
    journey.touchpoints.forEach((tp, tpIdx) => {
      const credit = journey.creditSplit[tpIdx] || 0;
      channelCredits[tp.channel] += credit;
    });
  });

  // Calculate scaling factor to adjust baseline credits (100) to actual conversionsCount
  const scale = conversionsCount / 100;
  
  // Calculate specific spend allocation per channel.
  // We can assign a standard relative cost weight per channel to make simulation realistic:
  // Social/Search usually swallows 70% of spend, Display/Video 25%, Direct 5%.
  const channelSpendAlloc: Record<ChannelType, number> = {
    Search: actualSpend * 0.35,
    Social: actualSpend * 0.35,
    Display: actualSpend * 0.15,
    Video: actualSpend * 0.12,
    Direct: actualSpend * 0.03
  };

  const attributionSummary: Record<ChannelType, { credits: number; conversionValue: number; cpa: number }> = {
    Search: { credits: 0, conversionValue: 0, cpa: 0 },
    Social: { credits: 0, conversionValue: 0, cpa: 0 },
    Display: { credits: 0, conversionValue: 0, cpa: 0 },
    Video: { credits: 0, conversionValue: 0, cpa: 0 },
    Direct: { credits: 0, conversionValue: 0, cpa: 0 }
  };

  (Object.keys(channelCredits) as ChannelType[]).forEach(ch => {
    const channelCredVal = channelCredits[ch] * scale;
    const channelRevenue = channelCredVal * averageOrderValue;
    const channelSpent = channelSpendAlloc[ch];
    const channelCpa = channelCredVal > 0 ? channelSpent / channelCredVal : 0;

    attributionSummary[ch] = {
      credits: Number(channelCredVal.toFixed(1)),
      conversionValue: Math.round(channelRevenue),
      cpa: Math.round(channelCpa)
    };
  });

  return {
    pacingStatus,
    pacingDetails,
    idealCumulativeSpend,
    idealSpendPath,
    actualSpendPath,
    deliveryEfficiencyIndex,
    ctr,
    cpc,
    cpa,
    roas,
    conversionsCount,
    revenue,
    attributionSummary
  };
}

// Generate dynamic AI Insights based on math analysis
export function generateInsights(
  params: CampaignParams,
  results: CalculationResults
): { title: string; body: string; type: 'warning' | 'positive' | 'neutral' }[] {
  const insights: { title: string; body: string; type: 'warning' | 'positive' | 'neutral' }[] = [];
  const { deliveryStrategy, actualSpend, targetImpressions, actualImpressions } = params;
  const { ctr, roas, deliveryEfficiencyIndex, pacingStatus, conversionsCount } = results;

  // pacing insight
  if (pacingStatus === 'Over-spending' && deliveryStrategy === 'Accelerated') {
    insights.push({
      title: 'Pacing Alert: Accelerated Flight Burn',
      body: 'Accelerated pacing strategy has exhausted budgets ahead of schedule. Your daily ad frequency cap might be triggering early in the diurnal cycle, missing crucial higher-converting evening and weekend purchase windows.',
      type: 'warning'
    });
  } else if (pacingStatus === 'Under-delivering') {
    insights.push({
      title: 'reach deficit: bid ceiling limitation',
      body: 'Under-delivery indicates active campaigns are losing bids in programmatic ad exchanges. Consider increasing the target Cost-Per-Mille (CPM) or expanding audience demographics to unlock pacing rate.',
      type: 'warning'
    });
  } else {
    insights.push({
      title: 'Pacing Optimization: Budget Evenly Sustained',
      body: 'Pacing efficiency is in equilibrium. Steady linear pacing provides optimal frequency caps and guarantees persistent touchpoints throughout the planned flight timeline.',
      type: 'positive'
    });
  }

  // performance insights based on ROAS / CTR
  if (roas > 2.5) {
    insights.push({
      title: 'High-Performance Return Matrix',
      body: `Excellent ROAS of ${roas.toFixed(2)}x is driven by strong conversion efficiency. Top contributing funnel interaction is attribution-tracked across Search keyword optimization. Recommend scaling budget limits by 15%.`,
      type: 'positive'
    });
  } else if (roas < 1.0 && actualSpend > 0) {
    insights.push({
      title: 'ROAS Deficit: funnels bleed conversion rate',
      body: `ROAS (${roas.toFixed(2)}x) is below cost basis. The current click-through rate (${ctr.toFixed(2)}%) shows healthy creative attention, but high customer bounce-rates on landing product details are suppressing ROAS. Check checkout friction fields.`,
      type: 'warning'
    });
  } else {
    insights.push({
      title: 'Funnel Balance: Performance Benchmark',
      body: `CTR of ${ctr.toFixed(2)}% is within normal operating values (Industry standard: 1.5% - 2.5%). Display and video ad formats are feeding brand-awareness targets adequately before search conversions act.`,
      type: 'neutral'
    });
  }

  // delivery efficiency
  if (deliveryEfficiencyIndex < 75) {
    insights.push({
      title: 'Target Calibration Required',
      body: `A Delivery Efficiency Index of ${deliveryEfficiencyIndex}% suggests target volumes ($${targetImpressions.toLocaleString()} expected impressions) are overly optimistic relative to market bidding density. Calibrate actual parameters.`,
      type: 'warning'
    });
  } else if (deliveryEfficiencyIndex >= 90) {
    insights.push({
      title: 'Exceptional Target Accuracy',
      body: `At ${deliveryEfficiencyIndex}% campaign precision, actual metrics are mirroring modeling presets with maximum delivery discipline. Excellent programmatic target group modeling.`,
      type: 'positive'
    });
  }

  return insights;
}
