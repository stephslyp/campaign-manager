import { useState } from 'react';
import { Input, Textarea, RadioGroup } from '../../ui';
import type { CampaignFormData, ActivationMode } from '../../../types/offer';
import { challengeIllustrations } from '../../../data/illustrations';
import { mockProducts } from '../../../data/products';
import styles from './sections.module.scss';

interface Props {
  formData: Partial<CampaignFormData>;
  errors: Record<string, string>;
  updateField: <K extends keyof CampaignFormData>(key: K, value: CampaignFormData[K]) => void;
}

function getTimeframeSnippet(formData: Partial<CampaignFormData>): string {
  const tf = formData.timeframe;
  if (!tf) return '';
  if (tf.mode === 'expiry_date' && tf.expiryDate) {
    return `Ends ${new Date(tf.expiryDate).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}.`;
  }
  if (tf.mode === 'countdown_days' && tf.countdownDays) {
    return `Ends in ${tf.countdownDays} days.`;
  }
  return '';
}

function generateDescription(formData: Partial<CampaignFormData>): string {
  const r = formData.reward;
  const basket = formData.basketCriteria;
  const sku = formData.skuCriteria;
  const type = formData.offerType;

  if (type === 'challenge') {
    const parts: string[] = [];
    if (basket?.basketSpend) parts.push(`Spend $${basket.basketSpend}`);
    if (basket?.shopCount && basket.shopCount > 1) parts.push(`across ${basket.shopCount} shops`);
    if (r?.type === 'points_fixed' && r.pointsAmount) parts.push(`to unlock ${r.pointsAmount} bonus points`);
    else if (r?.type === 'credit' && r.creditAmount) parts.push(`to unlock $${r.creditAmount} credit`);
    else parts.push('to unlock your reward');

    let desc = parts.length > 1 ? parts.join(' ') + '.' : 'Complete the challenge requirements to earn your reward.';
    const timeSnippet = getTimeframeSnippet(formData);
    if (timeSnippet) desc += ' ' + timeSnippet;
    return desc;
  }

  // Weekly / Member-only
  const parts: string[] = [];
  const skuIds = sku?.selectedSkuIds ?? [];
  if (skuIds.length === 1) {
    const p = mockProducts.find(pr => pr.id === skuIds[0]);
    if (p) parts.push(`Buy ${p.name}`);
  } else if (skuIds.length > 1) {
    parts.push(`Buy any of ${skuIds.length} eligible products`);
  }

  if (r?.type === 'points_fixed' && r.pointsAmount) parts.push(`and earn ${r.pointsAmount} bonus points`);
  else if (r?.type === 'points_multiplier' && r.pointsMultiplier) parts.push(`and earn ${r.pointsMultiplier}x points`);
  else if (r?.type === 'credit' && r.creditAmount) parts.push(`and get $${r.creditAmount} credit`);

  let desc = parts.length > 0 ? parts.join(' ') + '.' : '';
  const timeSnippet = getTimeframeSnippet(formData);
  if (timeSnippet) desc += (desc ? ' ' : '') + timeSnippet;
  return desc || 'Purchase qualifying products to earn your reward.';
}

function generateChallengeTitle(formData: Partial<CampaignFormData>): string {
  const r = formData.reward;
  const basket = formData.basketCriteria;
  if (!r) return 'Unlock reward';

  let rewardPart = '';
  if (r.type === 'points_fixed' && r.pointsAmount) rewardPart = `Earn ${r.pointsAmount} bonus points`;
  else if (r.type === 'credit' && r.creditAmount) rewardPart = `Get $${r.creditAmount} credit`;
  if (!rewardPart) return 'Unlock reward';

  if (basket?.basketSpend) return `Spend $${basket.basketSpend} and ${rewardPart.toLowerCase()}`;
  return rewardPart;
}

function generateTitle(formData: Partial<CampaignFormData>): string {
  const r = formData.reward;
  const skuIds = formData.skuCriteria?.selectedSkuIds ?? [];
  if (!r) return '';

  let rewardPart = '';
  if (r.type === 'points_fixed' && r.pointsAmount) rewardPart = `Earn ${r.pointsAmount} points`;
  else if (r.type === 'points_multiplier' && r.pointsMultiplier) rewardPart = `Earn ${r.pointsMultiplier}x points`;
  else if (r.type === 'credit' && r.creditAmount) rewardPart = `Get $${r.creditAmount} credit`;
  if (!rewardPart) return '';

  let productPart = '';
  if (skuIds.length === 1) {
    const p = mockProducts.find(pr => pr.id === skuIds[0]);
    if (p) productPart = ` on ${p.name.split(' ').slice(0, 3).join(' ')}`;
  } else if (skuIds.length > 1) {
    productPart = ` on ${skuIds.length} products`;
  }

  return `${rewardPart}${productPart}`;
}

function WriteForMePill({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  return (
    <button
      type="button"
      className={styles.writeForMePill}
      onClick={onClick}
      disabled={loading}
    >
      {loading ? 'Rewriting...' : 'Rewrite this'}
    </button>
  );
}

export function OfferDetailsSection({ formData, errors, updateField }: Props) {
  const isChallenge = formData.offerType === 'challenge';
  const [generating, setGenerating] = useState(false);
  const [generatingTitle, setGeneratingTitle] = useState(false);

  const handleGenerateDescription = () => {
    setGenerating(true);
    setTimeout(() => {
      const desc = generateDescription(formData);
      updateField('description', desc);
      setGenerating(false);
    }, 400);
  };

  const handleGenerateTitle = () => {
    setGeneratingTitle(true);
    setTimeout(() => {
      const title = isChallenge ? generateChallengeTitle(formData) : generateTitle(formData);
      if (title) updateField('title', title);
      setGeneratingTitle(false);
    }, 400);
  };

  return (
    <>
      {isChallenge ? (
        <>
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>Card title</label>
              <WriteForMePill onClick={handleGenerateTitle} loading={generatingTitle} />
            </div>
            <Input
              placeholder="e.g. Earn 500 bonus points"
              value={formData.title ?? ''}
              maxChars={60}
              error={errors['title']}
              onChange={e => updateField('title', e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>Description</label>
              <WriteForMePill onClick={handleGenerateDescription} loading={generating} />
            </div>
            <Textarea
              placeholder="Describe what the member needs to do and what they'll get"
              value={formData.description ?? ''}
              maxChars={200}
              error={errors['description']}
              onChange={e => updateField('description', e.target.value)}
            />
          </div>

          <RadioGroup
            label="Activation mode"
            options={[
              { value: 'manual', label: 'Manual' },
              { value: 'auto', label: 'Automatically activated' },
            ]}
            value={formData.activationMode ?? 'manual'}
            onChange={v => updateField('activationMode', v as ActivationMode)}
          />

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Card illustration</label>
            <div className={styles.illustrationGrid}>
              {challengeIllustrations.map(ill => (
                <div
                  key={ill.id}
                  className={`${styles.illustrationCard} ${formData.illustrationId === ill.id ? styles.selected : ''}`}
                  onClick={() => updateField('illustrationId', ill.id)}
                >
                  <img src={ill.src} alt={ill.name} className={styles.illustrationImg} />
                  <span className={styles.illustrationName}>{ill.name}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>Offer title</label>
              <WriteForMePill onClick={handleGenerateTitle} loading={generatingTitle} />
            </div>
            <Input
              placeholder="e.g. Earn 500 points on Cadbury"
              value={formData.title ?? ''}
              maxChars={60}
              error={errors['title']}
              onChange={e => updateField('title', e.target.value)}
            />
          </div>

          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>Description</label>
              <WriteForMePill onClick={handleGenerateDescription} loading={generating} />
            </div>
            <Textarea
              placeholder="Describe what the member needs to do and what they'll get"
              value={formData.description ?? ''}
              maxChars={200}
              error={errors['description']}
              onChange={e => updateField('description', e.target.value)}
            />
          </div>
        </>
      )}
    </>
  );
}
