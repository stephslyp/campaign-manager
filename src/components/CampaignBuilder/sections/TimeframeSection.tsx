import { Input, RadioGroup } from '../../ui';
import type { CampaignFormData, Timeframe, TimeframeMode } from '../../../types/offer';
import type { OfferTypeFieldConfig } from '../../../data/offerTypeConfig';

interface Props {
  config: OfferTypeFieldConfig;
  formData: Partial<CampaignFormData>;
  updateField: <K extends keyof CampaignFormData>(key: K, value: CampaignFormData[K]) => void;
}

export function TimeframeSection({ config, formData, updateField }: Props) {
  const tf = formData.timeframe ?? { mode: 'expiry_date' as const };

  const showExpiry = config.timeframeExpiry;
  const showCountdown = config.timeframeCountdown;

  const options = [
    showExpiry && { value: 'expiry_date', label: 'Ends on date' },
    showCountdown && { value: 'countdown_days', label: 'Days after activation' },
  ].filter(Boolean) as { value: string; label: string }[];

  const update = (patch: Partial<Timeframe>) => {
    updateField('timeframe', { ...tf, ...patch } as Timeframe);
  };

  // If only one option, don't show radio — just show the input
  if (options.length === 1) {
    const mode = options[0].value as TimeframeMode;
    return (
      <>
        {mode === 'expiry_date' ? (
          <Input
            label="Offer ends on"
            type="date"
            value={tf.expiryDate ?? ''}
            onChange={e => update({ mode, expiryDate: e.target.value })}
          />
        ) : (
          <Input
            label="Days to complete (after activation)"
            type="number"
            min={1}
            placeholder="e.g. 60"
            value={tf.countdownDays ?? ''}
            onChange={e => update({ mode, countdownDays: e.target.value ? Number(e.target.value) : undefined })}
          />
        )}
      </>
    );
  }

  return (
    <>
      <RadioGroup
        label="Timeframe type"
        options={options}
        value={tf.mode}
        onChange={v => update({ mode: v as TimeframeMode })}
      />

      {tf.mode === 'expiry_date' && (
        <Input
          label="Offer ends on"
          type="date"
          value={tf.expiryDate ?? ''}
          onChange={e => update({ expiryDate: e.target.value })}
        />
      )}

      {tf.mode === 'countdown_days' && (
        <Input
          label="Days to complete (after activation)"
          type="number"
          min={1}
          placeholder="e.g. 60"
          value={tf.countdownDays ?? ''}
          onChange={e => update({ countdownDays: e.target.value ? Number(e.target.value) : undefined })}
        />
      )}
    </>
  );
}
