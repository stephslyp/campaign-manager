import type { OfferType } from '../../types/offer';
import { offerTypeMeta } from '../../data/offerTypeConfig';
import styles from './ObjectivePicker.module.scss';

const offerTypes: OfferType[] = ['weekly', 'member_only', 'challenge'];

const mockupSrcs: Record<OfferType, string> = {
  weekly: '/mocks/weekly.svg',
  member_only: '/mocks/member-only.svg',
  challenge: '/mocks/challenge.svg',
};

interface Props {
  onSelect: (type: OfferType) => void;
}

export function ObjectivePicker({ onSelect }: Props) {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Create a new campaign</h1>
        <p className={styles.subtitle}>
          What kind of offer would you like to create today?
        </p>
      </div>
      <div className={styles.grid}>
        {offerTypes.map(type => {
          const meta = offerTypeMeta[type];
          return (
            <div key={type} className={styles.card} onClick={() => onSelect(type)}>
              <div className={styles.cardText}>
                <div className={styles.cardTitle}>{meta.title}</div>
                <div className={styles.cardDescription}>{meta.description}</div>
              </div>
              <div className={`${styles.cardPreview} ${type === 'weekly' || type === 'member_only' ? styles.previewSmall : styles.previewLarge}`}>
                <img
                  src={mockupSrcs[type]}
                  alt={`${meta.title} example`}
                  className={styles.cardImage}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
