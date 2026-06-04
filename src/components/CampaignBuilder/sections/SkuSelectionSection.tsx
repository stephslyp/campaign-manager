import { useState, useMemo } from 'react';
import { SearchInput, Chip, RadioGroup } from '../../ui';
import { mockProducts } from '../../../data/products';
import type { CampaignFormData, SkuCriteria } from '../../../types/offer';
import styles from './sections.module.scss';

interface Props {
  formData: Partial<CampaignFormData>;
  updateField: <K extends keyof CampaignFormData>(key: K, value: CampaignFormData[K]) => void;
}

export function SkuSelectionSection({ formData, updateField }: Props) {
  const [search, setSearch] = useState('');
  const sku = formData.skuCriteria ?? { mode: 'individual' as const, selectedSkuIds: [] };

  const filtered = useMemo(() => {
    if (!search) return mockProducts;
    const q = search.toLowerCase();
    return mockProducts.filter(
      p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [search]);

  const updateSku = (patch: Partial<SkuCriteria>) => {
    updateField('skuCriteria', { ...sku, ...patch } as SkuCriteria);
  };

  const toggleProduct = (id: string) => {
    if (sku.mode === 'individual') {
      // Single-select: toggle off if already selected, otherwise replace
      updateSku({ selectedSkuIds: sku.selectedSkuIds.includes(id) ? [] : [id] });
    } else {
      const ids = sku.selectedSkuIds.includes(id)
        ? sku.selectedSkuIds.filter(x => x !== id)
        : [...sku.selectedSkuIds, id];
      updateSku({ selectedSkuIds: ids });
    }
  };

  const selectedProducts = mockProducts.filter(p => sku.selectedSkuIds.includes(p.id));

  return (
    <>
      <RadioGroup
        label="SKU scope"
        options={[
          { value: 'individual', label: 'Specific product' },
          { value: 'range', label: 'Product range' },
        ]}
        value={sku.mode}
        onChange={v => updateSku({ mode: v as SkuCriteria['mode'], selectedSkuIds: [] })}
      />

      <SearchInput
        placeholder="Search by name, brand, category, or SKU..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {selectedProducts.length > 0 && (
        <div className={styles.selectedChipsRow}>
          <div className={styles.selectedChips}>
            {selectedProducts.map(p => (
              <Chip key={p.id} label={p.name} onRemove={() => toggleProduct(p.id)} />
            ))}
          </div>
          {sku.mode === 'range' && selectedProducts.length > 1 && (
            <button
              type="button"
              className={styles.clearAllBtn}
              onClick={() => updateSku({ selectedSkuIds: [] })}
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {sku.mode === 'individual' && sku.selectedSkuIds.length === 0 && (
        <p className={styles.hint}>Select a single product for this offer</p>
      )}
      {sku.mode === 'range' && sku.selectedSkuIds.length < 2 && (
        <p className={styles.hint}>Select two or more products for a range offer</p>
      )}

      <div className={styles.productGrid}>
        {filtered.map(product => (
          <div
            key={product.id}
            className={`${styles.productCard} ${sku.selectedSkuIds.includes(product.id) ? styles.selected : ''}`}
            onClick={() => toggleProduct(product.id)}
          >
            {product.image ? (
              <img src={product.image} alt={product.name} className={styles.productImg} />
            ) : (
              <div className={styles.productThumb} style={{ background: product.color }}>
                {product.brand.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className={styles.productInfo}>
              <div className={styles.productName}>{product.name}</div>
              <div className={styles.productMeta}>{product.sku} &middot; ${product.price.toFixed(2)}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
