import { RadioGroup } from '../../ui';
import type { CampaignFormData, TargetingMode } from '../../../types/offer';
import { mockSegments } from '../../../data/segments';
import styles from './sections.module.scss';

interface Props {
  formData: Partial<CampaignFormData>;
  updateField: <K extends keyof CampaignFormData>(key: K, value: CampaignFormData[K]) => void;
}

export function TargetingSection({ formData, updateField }: Props) {
  const selectedIds = formData.targetedSegmentIds ?? [];

  const toggleSegment = (id: string) => {
    const next = selectedIds.includes(id)
      ? selectedIds.filter(x => x !== id)
      : [...selectedIds, id];
    updateField('targetedSegmentIds', next);
  };

  return (
    <>
      <RadioGroup
        label="Who can see this offer?"
        options={[
          { value: 'all_members', label: 'All members' },
          { value: 'targeted', label: 'Targeted segment' },
        ]}
        value={formData.targetingMode ?? 'all_members'}
        onChange={v => updateField('targetingMode', v as TargetingMode)}
      />
      {formData.targetingMode === 'targeted' && (
        <div className={styles.fieldGroup}>
          <label className={styles.fixedTitleLabel}>Select segments</label>
          <div className={styles.segmentList}>
            {mockSegments.map(seg => (
              <div
                key={seg.id}
                className={`${styles.segmentCard} ${selectedIds.includes(seg.id) ? styles.selected : ''}`}
                onClick={() => toggleSegment(seg.id)}
              >
                <div className={styles.segmentCheck}>
                  {selectedIds.includes(seg.id) && (
                    <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <div className={styles.segmentInfo}>
                  <div className={styles.segmentName}>{seg.name}</div>
                  <div className={styles.segmentMeta}>{seg.description} &middot; {seg.size.toLocaleString()} members</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
