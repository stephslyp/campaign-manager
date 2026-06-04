import styles from './sections.module.scss';

interface CsvRow {
  skus: string;
  offer_title: string;
  reward_type: string;
  reward_amount: string;
}

interface Props {
  importedOffers: CsvRow[];
  onImport: () => void;
  onPreview: () => void;
  onRemove: () => void;
}

export function BulkImportSection({ importedOffers, onImport, onPreview, onRemove }: Props) {
  if (importedOffers.length > 0) {
    return (
      <>
        <p className={styles.hint}>
          You've imported offers from a CSV. These will be created as individual offers when you submit.
        </p>
        <div className={styles.csvBar}>
          <div className={styles.csvImported}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>{importedOffers.length} offer{importedOffers.length !== 1 ? 's' : ''} imported</span>
          </div>
          <div className={styles.csvActions}>
            <button className={styles.csvActionBtn} onClick={onPreview}>View details</button>
            <button className={styles.csvRemoveBtn} onClick={onRemove}>Remove</button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <p className={styles.hint}>
        Upload a CSV to create multiple offers at once. Each row in the file becomes a separate offer with its own SKU, title, and reward.
      </p>
      <button className={styles.csvImportBtn} onClick={onImport}>
        <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
        </svg>
        Import offers from CSV
      </button>
    </>
  );
}
