export interface Segment {
  id: string;
  name: string;
  size: number;
  description: string;
}

export const mockSegments: Segment[] = [
  { id: 'seg-1', name: 'High-value shoppers', size: 12400, description: 'Members who spend $200+ per week' },
  { id: 'seg-2', name: 'Lapsed members', size: 34200, description: 'Haven\'t shopped in 30+ days' },
  { id: 'seg-3', name: 'New members (< 30 days)', size: 8700, description: 'Joined in the last month' },
  { id: 'seg-4', name: 'Chocolate lovers', size: 18900, description: 'Frequent chocolate category buyers' },
  { id: 'seg-5', name: 'Health conscious', size: 15300, description: 'Regular organic & health food buyers' },
  { id: 'seg-6', name: 'Weekend warriors', size: 21600, description: 'Primarily shop on weekends' },
  { id: 'seg-7', name: 'Coffee enthusiasts', size: 9800, description: 'Frequent coffee category buyers' },
  { id: 'seg-8', name: 'Family shoppers', size: 27400, description: 'Large basket sizes, kid-friendly items' },
];
