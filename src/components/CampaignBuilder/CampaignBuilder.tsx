import { useState, useEffect } from 'react';
import type { OfferType } from '../../types/offer';
import { offerTypeFields, offerTypeMeta } from '../../data/offerTypeConfig';
import { useCampaignForm } from '../../hooks/useCampaignForm';
import { useOfferStrength } from '../../hooks/useOfferStrength';
import { Accordion, Button } from '../ui';
import { OfferStrength } from './OfferStrength/OfferStrength';
import { PhonePreview } from './PhonePreview/PhonePreview';
import { OfferDetailsSection } from './sections/OfferDetailsSection';
import { SkuSelectionSection } from './sections/SkuSelectionSection';
import { CriteriaSection } from './sections/CriteriaSection';
import { RewardSection } from './sections/RewardSection';
import { TimeframeSection } from './sections/TimeframeSection';
import { RedemptionsSection } from './sections/RedemptionsSection';
import { TargetingSection } from './sections/TargetingSection';
import { SupplierSection } from './sections/SupplierSection';
import { BulkImportSection } from './sections/BulkImportSection';
import { CsvImportModal, type CsvRow } from './CsvImportModal/CsvImportModal';
import { mockProducts } from '../../data/products';
import styles from './CampaignBuilder.module.scss';

interface Props {
  offerType: OfferType;
  onBack: () => void;
}

export function CampaignBuilder({ offerType, onBack }: Props) {
  const config = offerTypeFields[offerType];
  const meta = offerTypeMeta[offerType];
  const { formData, errors, updateField, handleSubmit } = useCampaignForm(offerType);
  const strength = useOfferStrength(formData);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [importedOffers, setImportedOffers] = useState<CsvRow[]>([]);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [devMode, setDevMode] = useState(false);

  const supportsCsvImport = offerType === 'weekly' || offerType === 'member_only';

  // Auto-prefill offer title from reward + product info (non-challenge types)
  useEffect(() => {
    if (offerType === 'challenge') return;
    const r = formData.reward;
    const skuIds = formData.skuCriteria?.selectedSkuIds ?? [];
    if (!r) return;

    let rewardPart = '';
    if (r.type === 'points_fixed' && r.pointsAmount) rewardPart = `Earn ${r.pointsAmount} points`;
    else if (r.type === 'points_multiplier' && r.pointsMultiplier) rewardPart = `Earn ${r.pointsMultiplier}x points`;
    else if (r.type === 'credit' && r.creditAmount) rewardPart = `Get $${r.creditAmount} credit`;

    if (!rewardPart) return;

    let productPart = '';
    if (skuIds.length === 1) {
      const p = mockProducts.find(pr => pr.id === skuIds[0]);
      if (p) productPart = ` on ${p.name.split(' ').slice(0, 3).join(' ')}`;
    } else if (skuIds.length > 1) {
      productPart = ` on ${skuIds.length} products`;
    }

    const generated = `${rewardPart}${productPart}`;
    if (generated.length <= 60) {
      updateField('title', generated);
    }
  }, [formData.reward, formData.skuCriteria?.selectedSkuIds, offerType, updateField]);

  const handleCsvImport = (rows: CsvRow[]) => {
    setImportedOffers(rows);
    setShowCsvModal(false);
    if (rows.length > 0) {
      const firstRow = rows[0];
      const firstSkus = firstRow.skus.split(',').map(s => s.trim()).filter(Boolean);
      const product = mockProducts.find(p => p.sku === firstSkus[0]);
      if (product) {
        const allSkuIds = rows
          .flatMap(r => r.skus.split(',').map(s => s.trim()).filter(Boolean))
          .map(sku => mockProducts.find(p => p.sku === sku)?.id)
          .filter(Boolean) as string[];
        updateField('skuCriteria', {
          mode: allSkuIds.length === 1 ? 'individual' : 'range',
          selectedSkuIds: allSkuIds,
        });
      }
      updateField('reward', {
        type: firstRow.reward_type as 'points_fixed' | 'points_multiplier' | 'credit',
        pointsAmount: firstRow.reward_type === 'points_fixed' ? Number(firstRow.reward_amount) : undefined,
        pointsMultiplier: firstRow.reward_type === 'points_multiplier' ? Number(firstRow.reward_amount) : undefined,
        creditAmount: firstRow.reward_type === 'credit' ? Number(firstRow.reward_amount) : undefined,
      });
    }
  };

  const handleClearImport = () => {
    setImportedOffers([]);
    updateField('skuCriteria', { mode: 'individual', selectedSkuIds: [] });
  };

  const hasSkuSection = config.skuSelection;
  const hasCriteriaSection = config.skuQuantity || config.skuSpendTarget || config.basketShopCount || config.basketSpend;
  const hasTargetingSection = config.targetingPersonalized;

  const isChallenge = offerType === 'challenge';
  const hasBulkImport = importedOffers.length > 0;

  const sections = [
    supportsCsvImport && {
      id: 'bulk',
      title: 'Bulk import',
      badge: hasBulkImport ? `${importedOffers.length} imported` : undefined,
      content: (
        <BulkImportSection
          importedOffers={importedOffers}
          onImport={() => setShowCsvModal(true)}
          onPreview={() => setShowPreviewModal(true)}
          onRemove={handleClearImport}
        />
      ),
    },
    // Hide Products when bulk import is active
    hasSkuSection && !hasBulkImport && {
      id: 'sku',
      title: 'Products',
      badge: formData.skuCriteria?.selectedSkuIds.length
        ? `${formData.skuCriteria.selectedSkuIds.length} selected`
        : undefined,
      content: <SkuSelectionSection formData={formData} updateField={updateField} />,
    },
    hasCriteriaSection && {
      id: 'criteria',
      title: 'Criteria',
      content: <CriteriaSection config={config} formData={formData} updateField={updateField} />,
    },
    // Hide Reward when bulk import is active
    !hasBulkImport && {
      id: 'reward',
      title: 'Reward',
      content: <RewardSection config={config} formData={formData} updateField={updateField} />,
    },
    {
      id: 'timeframe',
      title: 'Timeframe',
      content: <TimeframeSection config={config} formData={formData} updateField={updateField} />,
    },
    // Hide Offer details when bulk import is active
    !hasBulkImport && {
      id: 'details',
      title: 'Offer details',
      hint: 'Auto-generated from your offer details',
      content: <OfferDetailsSection formData={formData} errors={errors} updateField={updateField} />,
    },
    {
      id: 'redemptions',
      title: 'Redemptions',
      content: <RedemptionsSection formData={formData} updateField={updateField} />,
    },
    hasTargetingSection && {
      id: 'targeting',
      title: 'Targeting',
      content: <TargetingSection formData={formData} updateField={updateField} />,
    },
    config.supplierFunded && {
      id: 'supplier',
      title: 'Supplier',
      content: <SupplierSection formData={formData} updateField={updateField} />,
    },
  ].filter(Boolean) as { id: string; title: string; badge?: string; hint?: string; content: React.ReactNode }[];

  const onSubmit = () => {
    const result = handleSubmit();
    if (result) {
      setShowSuccess(true);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={onBack}>
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back
        </button>
        <span className={styles.topBarTitle}>New {meta.title}</span>
      </div>

      <div className={styles.layout}>
        <div className={styles.leftPanel}>
          <OfferStrength strength={strength} formData={formData} offerType={offerType} />
          <Accordion items={sections} defaultExpanded={hasSkuSection ? ['sku'] : ['reward']} />
          <div className={styles.submitBar}>
            <Button variant="secondary" onClick={onBack}>Cancel</Button>
            <Button onClick={onSubmit}>Create Campaign</Button>
          </div>
        </div>

        <div className={styles.rightPanel}>
          <PhonePreview formData={formData} offerType={offerType} importedOffers={importedOffers} devMode={devMode} />
        </div>
      </div>

      {showCsvModal && (
        <CsvImportModal
          offerType={offerType}
          onImport={handleCsvImport}
          onClose={() => setShowCsvModal(false)}
          hasExistingImport={importedOffers.length > 0}
        />
      )}

      {showPreviewModal && (
        <CsvImportModal
          offerType={offerType}
          onImport={(rows) => { handleCsvImport(rows); setShowPreviewModal(false); }}
          onClose={() => setShowPreviewModal(false)}
          initialRows={importedOffers}
        />
      )}

      <button
        className={`${styles.devToggle} ${devMode ? styles.devToggleActive : ''}`}
        onClick={() => setDevMode(d => !d)}
        title="Toggle Dev Mode"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
          <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
        Dev
      </button>

      {showSuccess && (
        <div className={styles.successOverlay} onClick={() => { setShowSuccess(false); onBack(); }}>
          <div className={styles.successModal} onClick={e => e.stopPropagation()}>
            <div className={styles.successIcon}>&#10003;</div>
            <div className={styles.successTitle}>Campaign created!</div>
            <div className={styles.successDesc}>
              Your {meta.title.toLowerCase()} is now live and visible to members.
            </div>
            <Button onClick={() => { setShowSuccess(false); onBack(); }}>
              Back to campaigns
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
