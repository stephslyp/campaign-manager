import { Toggle, Input } from '../../ui';
import type { CampaignFormData, Supplier } from '../../../types/offer';

interface Props {
  formData: Partial<CampaignFormData>;
  updateField: <K extends keyof CampaignFormData>(key: K, value: CampaignFormData[K]) => void;
}

export function SupplierSection({ formData, updateField }: Props) {
  const supplier = formData.supplier ?? { isSupplierFunded: false };

  const update = (patch: Partial<Supplier>) => {
    updateField('supplier', { ...supplier, ...patch } as Supplier);
  };

  return (
    <>
      <Toggle
        label="This offer is supplier funded"
        checked={supplier.isSupplierFunded}
        onChange={v => update({ isSupplierFunded: v, brandName: v ? supplier.brandName : undefined })}
      />

      {supplier.isSupplierFunded && (
        <Input
          label="Brand / supplier name"
          placeholder="e.g. Cadbury"
          value={supplier.brandName ?? ''}
          onChange={e => update({ brandName: e.target.value })}
        />
      )}
    </>
  );
}
