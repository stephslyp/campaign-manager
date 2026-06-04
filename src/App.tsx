import { useState } from 'react';
import type { OfferType } from './types/offer';
import { ObjectivePicker } from './components/ObjectivePicker/ObjectivePicker';
import { CampaignBuilder } from './components/CampaignBuilder/CampaignBuilder';

type Page = 'objective' | 'builder';

export default function App() {
  const [page, setPage] = useState<Page>('objective');
  const [offerType, setOfferType] = useState<OfferType>('weekly');

  const handleSelect = (type: OfferType) => {
    setOfferType(type);
    setPage('builder');
  };

  const handleBack = () => {
    setPage('objective');
  };

  if (page === 'builder') {
    return <CampaignBuilder key={offerType} offerType={offerType} onBack={handleBack} />;
  }

  return <ObjectivePicker onSelect={handleSelect} />;
}
