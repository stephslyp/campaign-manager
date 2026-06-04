export interface Illustration {
  id: string;
  name: string;
  src: string;
}

export const challengeIllustrations: Illustration[] = [
  { id: 'cash-coins', name: 'Cash & Coins', src: '/illustrations/cash-coins.svg' },
  { id: 'coins', name: 'Coins', src: '/illustrations/coins.svg' },
  { id: 'grocery-bags', name: 'Grocery Bags', src: '/illustrations/grocery-bags.svg' },
  { id: 'grocery-basket', name: 'Grocery Basket', src: '/illustrations/grocery-basket.svg' },
];
