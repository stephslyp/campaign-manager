import { z } from 'zod';

export const OfferType = z.enum(['weekly', 'member_only', 'challenge']);
export type OfferType = z.infer<typeof OfferType>;

export const SkuMode = z.enum(['individual', 'range']);
export type SkuMode = z.infer<typeof SkuMode>;

export const RewardType = z.enum(['points_fixed', 'points_multiplier', 'credit']);
export type RewardType = z.infer<typeof RewardType>;

export const TimeframeMode = z.enum(['expiry_date', 'countdown_days']);
export type TimeframeMode = z.infer<typeof TimeframeMode>;

export const RedemptionMode = z.enum(['single', 'multiple', 'unlimited']);
export type RedemptionMode = z.infer<typeof RedemptionMode>;

export const TargetingMode = z.enum(['all_members', 'targeted']);
export type TargetingMode = z.infer<typeof TargetingMode>;

export const ActivationMode = z.enum(['manual', 'auto']);
export type ActivationMode = z.infer<typeof ActivationMode>;

export const SkuCriteriaSchema = z.object({
  mode: SkuMode,
  selectedSkuIds: z.array(z.string()),
  quantity: z.number().min(1).optional(),
  spendTarget: z.number().positive().optional(),
});
export type SkuCriteria = z.infer<typeof SkuCriteriaSchema>;

export const BasketCriteriaSchema = z.object({
  shopCount: z.number().min(1).optional(),
  basketSpend: z.number().positive().optional(),
  spendScope: z.enum(['per_shop', 'total']).optional(),
});
export type BasketCriteria = z.infer<typeof BasketCriteriaSchema>;

export const RewardSchema = z.object({
  type: RewardType,
  pointsAmount: z.number().positive().optional(),
  pointsMultiplier: z.number().min(2).optional(),
  creditAmount: z.number().positive().optional(),
});
export type Reward = z.infer<typeof RewardSchema>;

export const TimeframeSchema = z.object({
  mode: TimeframeMode,
  expiryDate: z.string().optional(),
  countdownDays: z.number().positive().optional(),
});
export type Timeframe = z.infer<typeof TimeframeSchema>;

export const SupplierSchema = z.object({
  isSupplierFunded: z.boolean(),
  brandName: z.string().optional(),
});
export type Supplier = z.infer<typeof SupplierSchema>;

export const CampaignFormSchema = z.object({
  offerType: OfferType,
  title: z.string().min(1, 'Title is required').max(60, 'Title must be 60 characters or less'),
  description: z.string().max(200).optional(),
  illustrationId: z.string().optional(),
  skuCriteria: SkuCriteriaSchema.optional(),
  basketCriteria: BasketCriteriaSchema.optional(),
  reward: RewardSchema,
  timeframe: TimeframeSchema,
  redemptionMode: RedemptionMode,
  redemptionLimit: z.number().positive().optional(),
  targetingMode: TargetingMode,
  targetedSegmentIds: z.array(z.string()).optional(),
  activationMode: ActivationMode.optional(),
  supplier: SupplierSchema,
});

export type CampaignFormData = z.infer<typeof CampaignFormSchema>;
