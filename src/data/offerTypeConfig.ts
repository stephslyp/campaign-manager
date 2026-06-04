import type { OfferType } from '../types/offer';

export interface OfferTypeFieldConfig {
  skuSelection: boolean;
  skuQuantity: boolean;
  skuSpendTarget: boolean;
  basketShopCount: boolean;
  basketSpend: boolean;
  rewardPointsFixed: boolean;
  rewardPointsMultiplier: boolean;
  rewardCredit: boolean;
  timeframeExpiry: boolean;
  timeframeCountdown: boolean;
  targetingPersonalized: boolean;
  supplierFunded: boolean;
}

export const offerTypeFields: Record<OfferType, OfferTypeFieldConfig> = {
  weekly: {
    skuSelection: true,
    skuQuantity: true,
    skuSpendTarget: true,
    basketShopCount: false,
    basketSpend: false,
    rewardPointsFixed: true,
    rewardPointsMultiplier: true,
    rewardCredit: false,
    timeframeExpiry: true,
    timeframeCountdown: true,
    targetingPersonalized: true,
    supplierFunded: true,
  },
  member_only: {
    skuSelection: true,
    skuQuantity: true,
    skuSpendTarget: true,
    basketShopCount: false,
    basketSpend: false,
    rewardPointsFixed: true,
    rewardPointsMultiplier: true,
    rewardCredit: false,
    timeframeExpiry: true,
    timeframeCountdown: true,
    targetingPersonalized: false,
    supplierFunded: true,
  },
  challenge: {
    skuSelection: false,
    skuQuantity: false,
    skuSpendTarget: false,
    basketShopCount: true,
    basketSpend: true,
    rewardPointsFixed: true,
    rewardPointsMultiplier: false,
    rewardCredit: true,
    timeframeExpiry: true,
    timeframeCountdown: true,
    targetingPersonalized: true,
    supplierFunded: true,
  },
};

export interface OfferTypeMeta {
  title: string;
  tagline: string;
  description: string;
  icon: string;
  color: string;
}

export const offerTypeMeta: Record<OfferType, OfferTypeMeta> = {
  weekly: {
    title: 'Weekly Offer',
    tagline: 'Drive repeat purchases',
    description: 'Reward members for buying specific products each week. Great for moving stock and building purchase habits.',
    icon: '📅',
    color: '#495DE6',
  },
  member_only: {
    title: 'Member-Only Offer',
    tagline: 'Reward loyalty',
    description: 'Exclusive deals available to all members. Build deeper engagement with special product discounts and points bonuses.',
    icon: '⭐',
    color: '#0cac8c',
  },
  challenge: {
    title: 'Challenge',
    tagline: 'Gamify the experience',
    description: 'Set multi-shop or spend goals that members work toward over time. Drive engagement through achievement and stretch targets.',
    icon: '🏆',
    color: '#dc2040',
  },
};
