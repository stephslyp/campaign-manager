import { useState } from 'react';
import { SegmentedToggle } from '../../ui';
import type { CampaignFormData, OfferType } from '../../../types/offer';
import { offerTypeMeta } from '../../../data/offerTypeConfig';
import { mockProducts } from '../../../data/products';
import { challengeIllustrations } from '../../../data/illustrations';
import styles from './PhonePreview.module.scss';

interface CsvRow {
  skus: string;
  offer_title: string;
  reward_type: string;
  reward_amount: string;
}

interface Props {
  formData: Partial<CampaignFormData>;
  offerType: OfferType;
  importedOffers?: CsvRow[];
  devMode?: boolean;
}

function getRewardText(formData: Partial<CampaignFormData>): string {
  const r = formData.reward;
  if (!r) return '';
  if (r.type === 'points_fixed' && r.pointsAmount) return `Unlock ${r.pointsAmount} points`;
  if (r.type === 'points_multiplier' && r.pointsMultiplier) return `Earn ${r.pointsMultiplier}x points`;
  if (r.type === 'credit' && r.creditAmount) return `Get $${r.creditAmount} credit`;
  return '';
}

function getPointsBadge(formData: Partial<CampaignFormData>): string {
  const r = formData.reward;
  if (!r) return '';
  if (r.type === 'points_fixed' && r.pointsAmount) return `${r.pointsAmount} pts`;
  if (r.type === 'points_multiplier' && r.pointsMultiplier) return `${r.pointsMultiplier}x pts`;
  if (r.type === 'credit' && r.creditAmount) return `$${r.creditAmount}`;
  return '';
}

function getOfferSummary(formData: Partial<CampaignFormData>): string {
  const parts: string[] = [];
  const sku = formData.skuCriteria;
  const basket = formData.basketCriteria;

  if (sku && sku.selectedSkuIds.length > 0) {
    const names = sku.selectedSkuIds
      .map(id => mockProducts.find(p => p.id === id)?.name)
      .filter(Boolean);
    if (sku.quantity && sku.quantity > 1) {
      parts.push(`Buy ${sku.quantity} of`);
    } else if (sku.mode === 'range' && names.length > 1) {
      parts.push('Buy any');
    } else {
      parts.push('Buy');
    }
    if (names.length <= 2) {
      parts.push(names.join(' or '));
    } else {
      parts.push(`${names[0]} + ${names.length - 1} more`);
    }
    if (sku.spendTarget) {
      parts.push(`over $${sku.spendTarget}`);
    }
  }

  if (basket) {
    if (basket.basketSpend) {
      parts.push(`Spend $${basket.basketSpend}`);
    }
    if (basket.shopCount && basket.shopCount > 1) {
      parts.push(`in ${basket.shopCount} shops`);
      if (basket.spendScope === 'per_shop') parts.push('($' + (basket.basketSpend ?? '') + ' each)');
    }
  }

  return parts.join(' ');
}

function getTimeframeText(formData: Partial<CampaignFormData>): string {
  const tf = formData.timeframe;
  if (!tf) return '';
  if (tf.mode === 'expiry_date' && tf.expiryDate) {
    return `Ends ${new Date(tf.expiryDate).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  }
  if (tf.mode === 'countdown_days' && tf.countdownDays) {
    return `${tf.countdownDays} days after activating`;
  }
  return '';
}

function getIllustrationSrc(formData: Partial<CampaignFormData>): string | undefined {
  if (!formData.illustrationId) return undefined;
  return challengeIllustrations.find(i => i.id === formData.illustrationId)?.src;
}

function getChallengeCardText(formData: Partial<CampaignFormData>): string {
  const r = formData.reward;
  if (!r) return 'UNLOCK\nREWARD';
  if (r.type === 'points_fixed' && r.pointsAmount) return `UNLOCK\n${r.pointsAmount} POINTS`;
  if (r.type === 'credit' && r.creditAmount) return `UNLOCK\n$${r.creditAmount} CREDIT`;
  return 'UNLOCK\nREWARD';
}

const isAutoActivate = (formData: Partial<CampaignFormData>) => formData.activationMode === 'auto';

// ─── Weekly / Member-Only: product tile card ──────────────────
function ProductCardView({ formData, offerType, importedOffers = [] }: Props) {
  const selectedProducts = (formData.skuCriteria?.selectedSkuIds ?? [])
    .map(id => mockProducts.find(p => p.id === id))
    .filter(Boolean);
  const badge = getPointsBadge(formData);
  const sectionTitle = offerType === 'weekly' ? 'Your weekly offers' : 'Member-only offers';
  const subtitle = offerType === 'weekly'
    ? 'Offers activate when you visit this page!'
    : 'Available to all members, in-store and online';

  const hasImportedOffers = importedOffers.length > 0;
  const isRange = formData.skuCriteria?.mode === 'range';
  const isMultiSku = isRange && selectedProducts.length > 1;

  function getBadgeForRow(row: CsvRow): string {
    if (row.reward_type === 'points_fixed') return `${row.reward_amount} pts`;
    if (row.reward_type === 'points_multiplier') return `${row.reward_amount}x pts`;
    if (row.reward_type === 'credit') return `$${row.reward_amount}`;
    return '';
  }

  function renderProductThumb(product: typeof mockProducts[0], size: number = 60) {
    if (product.image) {
      return (
        <img
          src={product.image}
          alt={product.name}
          className={styles.productTileThumb}
          style={{ width: size, height: size, objectFit: 'cover' }}
        />
      );
    }
    return (
      <div
        className={styles.productTileThumb}
        style={{ background: product.color, width: size, height: size }}
      >
        {product.brand.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <div className={styles.cardPreview}>
      <div className={styles.productSectionHeader}>
        <div>
          <div className={styles.productSectionTitle}>{sectionTitle}</div>
          <div className={styles.productSectionSubtitle}>{subtitle}</div>
        </div>
        <div className={styles.arrowCircle}>
          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      </div>
      <div className={styles.productTileScroll}>
        {hasImportedOffers ? (
          importedOffers.map((row, i) => {
            const skus = row.skus.split(',').map(s => s.trim()).filter(Boolean);
            const products = skus.map(s => mockProducts.find(p => p.sku === s)).filter(Boolean);
            const firstProduct = products[0];
            const rowBadge = getBadgeForRow(row);
            const isMultiSkuRow = products.length > 1;
            return (
              <div key={i} className={styles.productTile}>
                {isMultiSkuRow ? (
                  <div className={styles.productTileImageGrid} style={{ background: '#f5f1eb' }}>
                    <div className={styles.fanLayout}>
                      {products.slice(0, 4).map((p, j) => {
                        const count = Math.min(products.length, 4);
                        const rotation = (j - (count - 1) / 2) * 8;
                        const translateY = Math.abs(j - (count - 1) / 2) * 4;
                        return p!.image ? (
                          <img key={p!.id} src={p!.image} alt={p!.name} className={styles.fanThumb}
                            style={{ transform: `rotate(${rotation}deg) translateY(${translateY}px)`, zIndex: count - Math.abs(j - (count - 1) / 2) }} />
                        ) : (
                          <div key={p!.id} className={styles.fanThumbFallback}
                            style={{ background: p!.color, transform: `rotate(${rotation}deg) translateY(${translateY}px)`, zIndex: count - Math.abs(j - (count - 1) / 2) }}>
                            {p!.brand.slice(0, 2).toUpperCase()}
                          </div>
                        );
                      })}
                    </div>
                    {rowBadge && <span className={styles.pointsBadge}>{rowBadge}</span>}
                  </div>
                ) : (
                  <div className={styles.productTileImage} style={{ background: firstProduct ? `${firstProduct.color}18` : '#f5f1eb' }}>
                    {firstProduct ? renderProductThumb(firstProduct) : <div className={styles.productTilePlaceholder} />}
                    {rowBadge && <span className={styles.pointsBadge}>{rowBadge}</span>}
                  </div>
                )}
                <div className={styles.productTileName}>{row.offer_title || firstProduct?.name || row.skus}</div>
              </div>
            );
          })
        ) : isMultiSku ? (
          // Product range: one combined tile with fan arrangement
          <div className={styles.productTile} style={{ width: 'auto', minWidth: 110 }}>
            <div className={styles.productTileImageGrid} style={{ background: '#f5f1eb' }}>
              <div className={styles.fanLayout}>
                {selectedProducts.slice(0, 4).map((p, i) => {
                  const count = Math.min(selectedProducts.length, 4);
                  const rotation = (i - (count - 1) / 2) * 8;
                  const translateY = Math.abs(i - (count - 1) / 2) * 4;
                  return p!.image ? (
                    <img
                      key={p!.id}
                      src={p!.image}
                      alt={p!.name}
                      className={styles.fanThumb}
                      style={{ transform: `rotate(${rotation}deg) translateY(${translateY}px)`, zIndex: count - Math.abs(i - (count - 1) / 2) }}
                    />
                  ) : (
                    <div
                      key={p!.id}
                      className={styles.fanThumbFallback}
                      style={{ background: p!.color, transform: `rotate(${rotation}deg) translateY(${translateY}px)`, zIndex: count - Math.abs(i - (count - 1) / 2) }}
                    >
                      {p!.brand.slice(0, 2).toUpperCase()}
                    </div>
                  );
                })}
              </div>
              {badge && <span className={styles.pointsBadge}>{badge}</span>}
            </div>
            <div className={styles.productTileName}>
              {formData.title || (selectedProducts.length <= 2
                ? selectedProducts.map(p => p!.name.split(' ').slice(0, 2).join(' ')).join(' & ')
                : `${selectedProducts[0]!.name.split(' ').slice(0, 2).join(' ')} + ${selectedProducts.length - 1} more`
              )}
            </div>
          </div>
        ) : selectedProducts.length > 0 ? (
          <div className={styles.productTile}>
            <div className={styles.productTileImage} style={{ background: `${selectedProducts[0]!.color}18` }}>
              {renderProductThumb(selectedProducts[0]!)}
              {badge && <span className={styles.pointsBadge}>{badge}</span>}
            </div>
            <div className={styles.productTileName}>{selectedProducts[0]!.name}</div>
          </div>
        ) : (
          <>
            <div className={styles.productTile}>
              <div className={styles.productTileImage} style={{ background: '#f5f1eb' }}>
                <div className={styles.productTilePlaceholder} />
                {badge && <span className={styles.pointsBadge}>{badge}</span>}
              </div>
              <div className={styles.productTileName}>{formData.title || 'Select a product'}</div>
            </div>
            <div className={styles.productTile}>
              <div className={styles.productTileImage} style={{ background: '#f5f1eb' }}>
                <div className={styles.productTilePlaceholder} />
              </div>
              <div className={styles.productTileName} style={{ color: '#ccc' }}>Product name</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Challenge: beige card ──────────────────────────
function ChallengeCardView({ formData }: { formData: Partial<CampaignFormData> }) {
  const text = getChallengeCardText(formData);
  const illustration = getIllustrationSrc(formData);
  const headline = formData.title || 'Unlock reward';
  const desc = formData.description || getOfferSummary(formData) || 'Complete the challenge to earn your reward.';
  const auto = isAutoActivate(formData);

  return (
    <div className={styles.cardPreview}>
      <div className={styles.sectionLabel}>Challenges</div>
      <div className={styles.challengeCard}>
        {!auto && <div className={styles.challengeActivateBtn}>Activate</div>}
        <div className={styles.challengeCardInner}>
          <div className={styles.challengeTextArea}>
            <div className={styles.challengeTitle}>
              {text.split('\n').map((line, i) => (
                <span key={i}>{line}<br /></span>
              ))}
            </div>
            <div className={styles.challengeTcs}>T&Cs apply</div>
          </div>
          {illustration && (
            <img src={illustration} alt="" className={styles.challengeIllustration} />
          )}
        </div>
        <div className={styles.challengeCardBelow}>
          <div className={styles.challengeHeadline}>{headline}</div>
          <div className={styles.challengeDescription}>{desc}</div>
        </div>
      </div>
    </div>
  );
}

// ─── Detail views ─────────────────────────────────────────────
function ChallengeDetailView({ formData }: { formData: Partial<CampaignFormData> }) {
  const text = getChallengeCardText(formData);
  const illustration = getIllustrationSrc(formData);
  const reward = getRewardText(formData);
  const summary = getOfferSummary(formData);
  const timeframe = getTimeframeText(formData);
  const desc = formData.description || summary || 'Complete the requirements to earn your reward.';
  const auto = isAutoActivate(formData);

  return (
    <div className={styles.detailPreview}>
      <div className={styles.challengeDetailBanner}>
        {!auto && <div className={styles.challengeDetailActivateBtn}>Activate</div>}
        <div className={styles.challengeDetailBannerText}>
          {text.split('\n').map((line, i) => (
            <span key={i}>{line}<br /></span>
          ))}
          <div className={styles.challengeDetailTcs}>T&Cs apply</div>
        </div>
        {illustration && (
          <img src={illustration} alt="" className={styles.challengeDetailIllustration} />
        )}
      </div>
      <div className={styles.detailBody}>
        <div className={styles.detailTitle}>{reward || formData.title || 'Unlock reward'}</div>
        <div className={styles.detailDesc}>{desc}</div>
        {timeframe && <div className={styles.cardMeta}>{timeframe}</div>}
        {!auto && <div className={styles.detailActivateBtn}>Activate</div>}
        <DetailHowItWorks reward={reward} summary={summary} auto={auto} />
        <DetailTerms timeframe={timeframe} />
      </div>
    </div>
  );
}

function ProductDetailView({ formData, offerType }: Props) {
  const selectedProducts = (formData.skuCriteria?.selectedSkuIds ?? [])
    .map(id => mockProducts.find(p => p.id === id))
    .filter(Boolean);
  const reward = getRewardText(formData);
  const summary = getOfferSummary(formData);
  const timeframe = getTimeframeText(formData);
  const title = formData.title || 'Untitled offer';
  const desc = formData.description || summary || 'Complete the requirements to earn your reward.';
  const badge = getPointsBadge(formData);
  const color = offerTypeMeta[offerType].color;
  const isMultiSku = formData.skuCriteria?.mode === 'range' && selectedProducts.length > 1;

  return (
    <div className={styles.detailPreview}>
      {selectedProducts.length > 0 ? (
        <div className={styles.productDetailBanner} style={{ background: `${selectedProducts[0]!.color}18` }}>
          {selectedProducts[0]!.image ? (
            <img
              src={selectedProducts[0]!.image}
              alt={selectedProducts[0]!.name}
              className={styles.productDetailThumb}
              style={{ objectFit: 'cover' }}
            />
          ) : (
            <div className={styles.productDetailThumb} style={{ background: selectedProducts[0]!.color }}>
              {selectedProducts[0]!.brand.slice(0, 2).toUpperCase()}
            </div>
          )}
          {badge && <span className={styles.pointsBadgeLg}>{badge}</span>}
        </div>
      ) : (
        <div className={styles.detailBanner} style={{ background: `linear-gradient(135deg, ${color}, ${color}dd)` }}>
          <span className={styles.detailBannerText}>{reward || title}</span>
        </div>
      )}
      <div className={styles.detailBody}>
        <div className={styles.detailTitle}>{reward || title}</div>
        <div className={styles.detailDesc}>{desc}</div>
        {isMultiSku && (
          <div className={styles.skuList}>
            <div className={styles.skuListTitle}>Eligible products</div>
            {selectedProducts.map(p => (
              <div key={p!.id} className={styles.skuListItem}>
                {p!.image ? (
                  <img src={p!.image} alt="" className={styles.skuListImg} />
                ) : (
                  <div className={styles.skuListDot} style={{ background: p!.color }} />
                )}
                <span>{p!.name}</span>
              </div>
            ))}
          </div>
        )}
        {timeframe && <div className={styles.cardMeta}>{timeframe}</div>}
        <DetailHowItWorks reward={reward} summary={summary} auto={false} />
        <DetailTerms timeframe={timeframe} />
      </div>
    </div>
  );
}

// ─── Shared detail components ─────────────────────────────────
function DetailHowItWorks({ reward, summary, auto }: { reward: string; summary: string; auto: boolean }) {
  return (
    <div className={styles.howItWorks}>
      <div className={styles.howHeader}>How it works</div>
      {!auto && (
        <div className={styles.step}>
          <div className={styles.stepIcon}>1</div>
          <div className={styles.stepText}>
            <span className={styles.stepTitle}>Activate this offer</span>
            Tap the "Activate" button above
          </div>
        </div>
      )}
      <div className={styles.step}>
        <div className={styles.stepIcon}>{auto ? '1' : '2'}</div>
        <div className={styles.stepText}>
          <span className={styles.stepTitle}>Shop as usual</span>
          Pay with a linked card or scan your loyalty card at checkout
        </div>
      </div>
      <div className={styles.step}>
        <div className={styles.stepIcon}>{auto ? '2' : '3'}</div>
        <div className={styles.stepText}>
          <span className={styles.stepTitle}>
            {reward || 'Earn your reward'}
          </span>
          {summary
            ? `${summary}, your reward will automatically appear in your account`
            : 'Complete the offer and your reward appears automatically'
          }
        </div>
      </div>
    </div>
  );
}

function DetailTerms({ timeframe }: { timeframe: string }) {
  return (
    <div className={styles.termsSection}>
      <div className={styles.termsTitle}>Terms & Conditions</div>
      <ul className={styles.termsList}>
        {timeframe && <li>Offer valid {timeframe.toLowerCase()}</li>}
        <li>Reward must be redeemed in a single transaction</li>
        <li>Cannot be exchanged for cash or points</li>
        <li>Excludes gift cards, tobacco, and other non-eligible items</li>
        <li>Available to Go Rewards members only</li>
      </ul>
    </div>
  );
}

// ─── Router views ─────────────────────────────────────────────
function CardView({ formData, offerType, importedOffers }: Props) {
  if (offerType === 'challenge') return <ChallengeCardView formData={formData} />;
  return <ProductCardView formData={formData} offerType={offerType} importedOffers={importedOffers} />;
}

function DetailView({ formData, offerType }: Props) {
  if (offerType === 'challenge') return <ChallengeDetailView formData={formData} />;
  return <ProductDetailView formData={formData} offerType={offerType} />;
}

// ─── JSON View ───────────────────────────────────────────────
function JsonView({ formData, offerType, importedOffers }: Props) {
  const data = {
    offerType,
    ...formData,
    ...(importedOffers && importedOffers.length > 0 ? { importedOffers } : {}),
  };

  return (
    <div className={styles.jsonView}>
      <pre className={styles.jsonPre}>
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────
export function PhonePreview({ formData, offerType, importedOffers = [], devMode = false }: Props) {
  const [view, setView] = useState<'card' | 'detail' | 'json'>('card');
  const hasDetailView = offerType !== 'member_only';
  const activeView = view === 'json' && devMode ? 'json' : (hasDetailView ? (view === 'detail' ? 'detail' : 'card') : 'card');
  const hasContent = offerType === 'challenge' || importedOffers.length > 0 || !!(
    formData.title || formData.reward?.pointsAmount || formData.reward?.creditAmount || formData.reward?.pointsMultiplier ||
    (formData.skuCriteria?.selectedSkuIds?.length ?? 0) > 0
  );

  const toggleOptions = [
    { value: 'card', label: 'Card view' },
    ...(hasDetailView ? [{ value: 'detail', label: 'Detail view' }] : []),
    ...(devMode ? [{ value: 'json', label: 'JSON' }] : []),
  ];

  return (
    <div className={styles.container}>
      {toggleOptions.length > 1 && (
        <div className={styles.toggleWrapper}>
          <SegmentedToggle
            options={toggleOptions}
            value={activeView}
            onChange={v => setView(v as 'card' | 'detail' | 'json')}
          />
        </div>
      )}
      <div className={styles.phone}>
        <img src="/phone-frame.svg?v=4" alt="" className={styles.phoneFrame} />
        <div className={styles.screenContent}>
          {activeView === 'json' ? (
            <JsonView formData={formData} offerType={offerType} importedOffers={importedOffers} />
          ) : !hasContent ? (
            <div className={styles.placeholder}>
              Start filling in your offer details to see a preview
            </div>
          ) : activeView === 'card' ? (
            <CardView formData={formData} offerType={offerType} importedOffers={importedOffers} />
          ) : (
            <DetailView formData={formData} offerType={offerType} />
          )}
        </div>
      </div>
    </div>
  );
}
