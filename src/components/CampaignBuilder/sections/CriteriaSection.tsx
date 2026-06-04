import { Input, RadioGroup } from '../../ui';
import type { CampaignFormData, SkuCriteria, BasketCriteria } from '../../../types/offer';
import type { OfferTypeFieldConfig } from '../../../data/offerTypeConfig';
import styles from './sections.module.scss';

interface Props {
  config: OfferTypeFieldConfig;
  formData: Partial<CampaignFormData>;
  updateField: <K extends keyof CampaignFormData>(key: K, value: CampaignFormData[K]) => void;
}

export function CriteriaSection({ config, formData, updateField }: Props) {
  const sku = formData.skuCriteria;
  const basket = formData.basketCriteria ?? { shopCount: 1, spendScope: 'per_shop' as const };

  const updateSku = (patch: Partial<SkuCriteria>) => {
    if (!sku) return;
    updateField('skuCriteria', { ...sku, ...patch } as SkuCriteria);
  };

  const updateBasket = (patch: Partial<BasketCriteria>) => {
    updateField('basketCriteria', { ...basket, ...patch } as BasketCriteria);
  };

  const hasSkuFields = config.skuQuantity || config.skuSpendTarget;
  const hasBasketFields = config.basketShopCount || config.basketSpend;

  if (!hasSkuFields && !hasBasketFields) return null;

  return (
    <>
      {config.skuQuantity && sku && (
        <Input
          label="Purchase quantity"
          type="number"
          min={1}
          placeholder="e.g. 2"
          value={sku.quantity ?? ''}
          onChange={e => updateSku({ quantity: e.target.value ? Number(e.target.value) : undefined })}
        />
      )}

      {config.skuSpendTarget && sku && (
        <Input
          label="Spend target on selected products ($)"
          type="number"
          min={0}
          step={5}
          placeholder="e.g. 50"
          value={sku.spendTarget ?? ''}
          onChange={e => updateSku({ spendTarget: e.target.value ? Number(e.target.value) : undefined })}
        />
      )}

      {config.basketShopCount && (
        <Input
          label="Number of shops"
          type="number"
          min={1}
          placeholder="e.g. 2"
          value={basket.shopCount ?? ''}
          onChange={e => updateBasket({ shopCount: e.target.value ? Number(e.target.value) : undefined })}
        />
      )}

      {config.basketSpend && (
        <div className={styles.fieldGroup}>
          <Input
            label="Basket spend target ($)"
            type="number"
            min={0}
            step={5}
            placeholder="e.g. 50"
            value={basket.basketSpend ?? ''}
            onChange={e => updateBasket({ basketSpend: e.target.value ? Number(e.target.value) : undefined })}
          />
          {(basket.shopCount ?? 1) > 1 && (
            <RadioGroup
              label="Spend applies to"
              options={[
                { value: 'per_shop', label: 'Per shop' },
                { value: 'total', label: 'Total across all shops' },
              ]}
              value={basket.spendScope ?? 'per_shop'}
              onChange={v => updateBasket({ spendScope: v as 'per_shop' | 'total' })}
            />
          )}
        </div>
      )}
    </>
  );
}
