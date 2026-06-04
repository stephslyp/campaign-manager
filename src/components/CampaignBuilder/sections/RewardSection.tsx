import { Input, RadioGroup } from '../../ui';
import type { CampaignFormData, Reward, RewardType } from '../../../types/offer';
import type { OfferTypeFieldConfig } from '../../../data/offerTypeConfig';

interface Props {
  config: OfferTypeFieldConfig;
  formData: Partial<CampaignFormData>;
  updateField: <K extends keyof CampaignFormData>(key: K, value: CampaignFormData[K]) => void;
}

export function RewardSection({ config, formData, updateField }: Props) {
  const reward = formData.reward ?? { type: 'points_fixed' as const };

  const options = [
    config.rewardPointsFixed && { value: 'points_fixed', label: 'Fixed points' },
    config.rewardPointsMultiplier && { value: 'points_multiplier', label: 'Points multiplier' },
    config.rewardCredit && { value: 'credit', label: 'Credit ($)' },
  ].filter(Boolean) as { value: string; label: string }[];

  const update = (patch: Partial<Reward>) => {
    updateField('reward', { ...reward, ...patch } as Reward);
  };

  return (
    <>
      <RadioGroup
        label="Reward type"
        options={options}
        value={reward.type}
        onChange={v => update({ type: v as RewardType })}
      />

      {reward.type === 'points_fixed' && (
        <Input
          label="Points amount"
          type="number"
          min={1}
          placeholder="e.g. 500"
          value={reward.pointsAmount ?? ''}
          onChange={e => update({ pointsAmount: e.target.value ? Number(e.target.value) : undefined })}
        />
      )}

      {reward.type === 'points_multiplier' && (
        <Input
          label="Points multiplier"
          type="number"
          min={2}
          placeholder="e.g. 3 (for 3x points)"
          value={reward.pointsMultiplier ?? ''}
          onChange={e => update({ pointsMultiplier: e.target.value ? Number(e.target.value) : undefined })}
        />
      )}

      {reward.type === 'credit' && (
        <Input
          label="Credit amount ($)"
          type="number"
          min={1}
          step={5}
          placeholder="e.g. 10"
          value={reward.creditAmount ?? ''}
          onChange={e => update({ creditAmount: e.target.value ? Number(e.target.value) : undefined })}
        />
      )}
    </>
  );
}
