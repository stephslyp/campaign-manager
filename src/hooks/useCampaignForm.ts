import { useState, useCallback } from 'react';
import type { CampaignFormData, OfferType } from '../types/offer';
import { CampaignFormSchema } from '../types/offer';

function getDefaults(offerType: OfferType): Partial<CampaignFormData> {
  const base: Partial<CampaignFormData> = {
    offerType,
    title: '',
    description: '',
    illustrationId: offerType === 'challenge' ? 'cash-coins' : undefined,
    activationMode: offerType === 'challenge' ? 'manual' : undefined,
    reward: { type: 'points_fixed' },
    timeframe: { mode: 'expiry_date' },
    redemptionMode: 'single',
    targetingMode: 'all_members',
    supplier: { isSupplierFunded: false },
  };

  if (offerType === 'weekly' || offerType === 'member_only') {
    base.skuCriteria = { mode: 'individual', selectedSkuIds: [] };
  }

  if (offerType === 'challenge') {
    base.basketCriteria = { shopCount: 1, spendScope: 'per_shop' };
  }

  return base;
}

export function useCampaignForm(offerType: OfferType) {
  const [formData, setFormData] = useState<Partial<CampaignFormData>>(() => getDefaults(offerType));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const updateField = useCallback(<K extends keyof CampaignFormData>(
    key: K,
    value: CampaignFormData[K]
  ) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  }, [offerType]);

  const updateNested = useCallback((
    path: string,
    value: unknown
  ) => {
    setFormData(prev => {
      const [parent, child] = path.split('.');
      const parentKey = parent as keyof CampaignFormData;
      const existing = (prev[parentKey] ?? {}) as Record<string, unknown>;
      return { ...prev, [parent]: { ...existing, [child]: value } };
    });
  }, []);

  const validate = useCallback((): boolean => {
    const result = CampaignFormSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        fieldErrors[issue.path.join('.')] = issue.message;
      }
      setErrors(fieldErrors);
      return false;
    }
    setErrors({});
    return true;
  }, [formData]);

  const handleSubmit = useCallback(() => {
    setSubmitted(true);
    if (validate()) {
      return formData as CampaignFormData;
    }
    return null;
  }, [formData, validate]);

  const reset = useCallback(() => {
    setFormData(getDefaults(offerType));
    setErrors({});
    setSubmitted(false);
  }, [offerType]);

  return { formData, errors, submitted, updateField, updateNested, validate, handleSubmit, reset };
}
