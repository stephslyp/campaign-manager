import { useMemo } from 'react';
import type { CampaignFormData } from '../types/offer';
import { calculateStrength, type StrengthResult } from '../data/offerStrengthRules';

export function useOfferStrength(formData: Partial<CampaignFormData>): StrengthResult {
  return useMemo(() => calculateStrength(formData), [formData]);
}
