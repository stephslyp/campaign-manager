import { Input, RadioGroup } from '../../ui';
import type { CampaignFormData, RedemptionMode } from '../../../types/offer';

interface Props {
  formData: Partial<CampaignFormData>;
  updateField: <K extends keyof CampaignFormData>(key: K, value: CampaignFormData[K]) => void;
}

export function RedemptionsSection({ formData, updateField }: Props) {
  return (
    <>
      <RadioGroup
        label="How many times can a member redeem this?"
        options={[
          { value: 'single', label: 'Once only' },
          { value: 'multiple', label: 'Limited' },
          { value: 'unlimited', label: 'Unlimited' },
        ]}
        value={formData.redemptionMode ?? 'single'}
        onChange={v => updateField('redemptionMode', v as RedemptionMode)}
      />

      {formData.redemptionMode === 'multiple' && (
        <Input
          label="Maximum redemptions"
          type="number"
          min={2}
          placeholder="e.g. 5"
          value={formData.redemptionLimit ?? ''}
          onChange={e => updateField('redemptionLimit', e.target.value ? Number(e.target.value) : undefined)}
        />
      )}
    </>
  );
}
