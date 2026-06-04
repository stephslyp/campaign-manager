import type { CampaignFormData } from '../types/offer';

export interface StrengthRule {
  id: string;
  label: string;
  points: number;
  check: (data: Partial<CampaignFormData>) => boolean;
}

export const strengthRules: StrengthRule[] = [
  {
    id: 'has_title',
    label: 'Add a compelling offer title',
    points: 15,
    check: d => d.offerType === 'challenge' || (d.title?.length ?? 0) >= 5,
  },
  {
    id: 'has_description',
    label: 'Add a description to explain the offer',
    points: 10,
    check: d => {
      // Weekly and member-only don't have description fields
      if (d.offerType === 'weekly' || d.offerType === 'member_only') return true;
      return (d.description?.length ?? 0) >= 10;
    },
  },
  {
    id: 'reward_set',
    label: 'Set a reward amount',
    points: 20,
    check: d => {
      if (!d.reward) return false;
      return !!(d.reward.pointsAmount || d.reward.pointsMultiplier || d.reward.creditAmount);
    },
  },
  {
    id: 'timeframe_set',
    label: 'Set a timeframe for the offer',
    points: 10,
    check: d => !!(d.timeframe?.expiryDate || d.timeframe?.countdownDays),
  },
  {
    id: 'sku_selected',
    label: 'Select products to feature in your offer',
    points: 15,
    check: d => {
      if (!d.skuCriteria) return true;
      return d.skuCriteria.selectedSkuIds.length > 0;
    },
  },
  {
    id: 'reward_first',
    label: 'Lead with the reward — members respond to value upfront',
    points: 10,
    check: d => {
      if (d.offerType === 'challenge') return true;
      const t = d.title?.toLowerCase() ?? '';
      return /^(get|earn|unlock|win|save|free|\$|\d+x|\d+ point)/.test(t);
    },
  },
  {
    id: 'copy_concise',
    label: 'Text is truncated — make copy more concise for readability',
    points: 10,
    check: d => {
      // Only applies to types with description fields (challenge, welcome)
      if (d.offerType === 'weekly' || d.offerType === 'member_only') return true;
      const titleOk = (d.title?.length ?? 0) <= 30;
      const descOk = (d.description?.length ?? 0) <= 80;
      return titleOk && descOk;
    },
  },
  {
    id: 'illustration_set',
    label: 'Choose an illustration for the challenge card',
    points: 5,
    check: d => d.offerType !== 'challenge' || !!d.illustrationId,
  },
  {
    id: 'limited_redemptions',
    label: 'Limit redemptions to create urgency',
    points: 10,
    check: d => d.redemptionMode !== 'unlimited',
  },
];

export type StrengthTier = 'poor' | 'fair' | 'good' | 'excellent';

export interface StrengthResult {
  score: number;
  tier: StrengthTier;
  tips: string[];
}

export function calculateStrength(data: Partial<CampaignFormData>): StrengthResult {
  let score = 0;
  const tips: string[] = [];

  for (const rule of strengthRules) {
    if (rule.check(data)) {
      score += rule.points;
    } else {
      tips.push(rule.label);
    }
  }

  score = Math.min(score, 100);
  const tier: StrengthTier =
    score >= 80 ? 'excellent' :
    score >= 55 ? 'good' :
    score >= 30 ? 'fair' : 'poor';

  return { score, tier, tips: tips.slice(0, 3) };
}
