import type { StrengthResult } from '../../../data/offerStrengthRules';
import type { CampaignFormData, OfferType } from '../../../types/offer';
import styles from './OfferStrength.module.scss';

const SEGMENT_COLORS = ['#dc2040', '#f6bc2f', '#87c55b', '#0cac8c'];
const SEGMENT_THRESHOLDS = [25, 50, 75, 100];

interface Props {
  strength: StrengthResult;
  formData?: Partial<CampaignFormData>;
  offerType?: OfferType;
}

interface Insight {
  icon: string;
  text: string;
}

function getInsights(offerType?: OfferType, formData?: Partial<CampaignFormData>): Insight[] {
  if (!offerType) return [];
  const insights: Insight[] = [];
  const r = formData?.reward;

  if (offerType === 'weekly') {
    if (r?.type === 'points_fixed' && r.pointsAmount && r.pointsAmount < 100) {
      insights.push({ icon: '💡', text: 'Weekly offers with 100+ points saw 34% higher activation rates last month.' });
    }
    if (!formData?.skuCriteria?.selectedSkuIds?.length) {
      insights.push({ icon: '🛒', text: 'Chocolate and snacks categories drive the most weekly offer engagement.' });
    }
    if (formData?.skuCriteria?.mode === 'range') {
      insights.push({ icon: '📊', text: 'Multi-product offers convert 22% better than single-product offers.' });
    }
  }

  if (offerType === 'member_only') {
    insights.push({ icon: '⭐', text: 'Member-only offers with points multipliers see 2.5x more engagement than fixed points.' });
  }

  if (offerType === 'challenge') {
    if (formData?.basketCriteria?.basketSpend && formData.basketCriteria.basketSpend > 50) {
      insights.push({ icon: '🎯', text: 'Challenges with a $30-50 spend target have the highest completion rate (68%).' });
    }
    if (r?.type === 'credit') {
      insights.push({ icon: '💰', text: 'Credit rewards drive 41% more repeat visits than points rewards for challenges.' });
    }
    if (!formData?.timeframe?.countdownDays && !formData?.timeframe?.expiryDate) {
      insights.push({ icon: '⏰', text: '14-28 day challenge windows see the best balance of urgency and completion.' });
    }
  }

  if (formData?.timeframe?.countdownDays && formData.timeframe.countdownDays > 30) {
    insights.push({ icon: '📅', text: 'Offers under 30 days create urgency — longer timeframes see 18% fewer activations.' });
  }

  return insights.slice(0, 2);
}

export function OfferStrength({ strength, formData, offerType }: Props) {
  const insights = getInsights(offerType, formData);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.title}>Offer strength</span>
        <span className={`${styles.tierBadge} ${styles[strength.tier]}`}>
          {strength.tier}
        </span>
      </div>

      <div className={styles.gauge}>
        {SEGMENT_COLORS.map((color, i) => {
          const segMin = i === 0 ? 0 : SEGMENT_THRESHOLDS[i - 1];
          const segMax = SEGMENT_THRESHOLDS[i];
          const segRange = segMax - segMin;
          const fill = Math.max(0, Math.min(1, (strength.score - segMin) / segRange));

          return (
            <div key={i} className={styles.gaugeSegment}>
              <div
                className={styles.gaugeSegmentFill}
                style={{
                  background: color,
                  transform: `scaleX(${fill})`,
                }}
              />
            </div>
          );
        })}
      </div>

      {strength.tips.length > 0 && (
        <div className={styles.tips}>
          {strength.tips.map((tip, i) => (
            <div key={i} className={styles.tip}>
              <span className={styles.tipIcon}>
                <svg width="14" height="14" viewBox="0 0 20 20" fill="#f6bc2f">
                  <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z"/>
                </svg>
              </span>
              {tip}
            </div>
          ))}
        </div>
      )}

      {insights.length > 0 && (
        <div className={styles.insights}>
          {insights.map((insight, i) => (
            <div key={i} className={styles.insight}>
              <span className={styles.insightIcon}>{insight.icon}</span>
              <span className={styles.insightText}>{insight.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
