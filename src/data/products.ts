import type { Product } from '../types/product';

export const mockProducts: Product[] = [
  { id: 'p01', name: 'Cadbury Dairy Milk Block 180g', brand: 'Cadbury', category: 'Chocolate', price: 5.00, sku: '294710', color: '#4B0082' },
  { id: 'p02', name: 'Cadbury Fruit & Nut Block 180g', brand: 'Cadbury', category: 'Chocolate', price: 5.50, sku: '294711', color: '#5B2C6F' },
  { id: 'p03', name: 'Cadbury Dark Milk Block 160g', brand: 'Cadbury', category: 'Chocolate', price: 5.00, sku: '294712', color: '#3B0052' },
  { id: 'p04', name: 'Cadbury Caramello Block 180g', brand: 'Cadbury', category: 'Chocolate', price: 5.50, sku: '294713', color: '#6B3FA0' },
  { id: 'p05', name: 'Darrell Lea Chocolate Block 180g', brand: 'Darrell Lea', category: 'Chocolate', price: 5.00, sku: '318204', color: '#2E4057' },
  { id: 'p06', name: 'Lindt Excellence Dark 100g', brand: 'Lindt', category: 'Chocolate', price: 6.50, sku: '318205', color: '#8B0000' },
  { id: 'p07', name: 'Coca-Cola Classic 1.25L', brand: 'Coca-Cola', category: 'Beverages', price: 3.50, sku: '450391', color: '#DC143C' },
  { id: 'p08', name: 'Coca-Cola Zero Sugar 1.25L', brand: 'Coca-Cola', category: 'Beverages', price: 3.50, sku: '450392', color: '#1C1C1C' },
  { id: 'p09', name: 'Sprite Lemonade 1.25L', brand: 'Coca-Cola', category: 'Beverages', price: 3.50, sku: '450393', color: '#228B22' },
  { id: 'p10', name: 'Fanta Orange 1.25L', brand: 'Coca-Cola', category: 'Beverages', price: 3.50, sku: '450394', color: '#FF8C00' },
  { id: 'p11', name: "Smith's Original Chips 170g", brand: "Smith's", category: 'Snacks', price: 4.50, sku: '527806', color: '#DAA520' },
  { id: 'p12', name: "Smith's Salt & Vinegar Chips 170g", brand: "Smith's", category: 'Snacks', price: 4.50, sku: '527807', color: '#4682B4' },
  { id: 'p13', name: 'Doritos Cheese Supreme 170g', brand: 'Doritos', category: 'Snacks', price: 5.00, sku: '613948', color: '#B22222' },
  { id: 'p14', name: 'Doritos Nacho Cheese 170g', brand: 'Doritos', category: 'Snacks', price: 5.00, sku: '613949', color: '#CD853F' },
  { id: 'p15', name: 'Nescafe Blend 43 Instant 150g', brand: 'Nescafe', category: 'Coffee', price: 12.00, sku: '739152', color: '#5C4033' },
  { id: 'p16', name: 'Nescafe Gold Original 200g', brand: 'Nescafe', category: 'Coffee', price: 16.00, sku: '739153', color: '#8B6914' },
  { id: 'p17', name: 'Health Lab Chocolate Peanut Butter Bites 40g', brand: 'Health Lab', category: 'Snacks', price: 3.50, sku: '841067', color: '#8B4513', image: '/products/product-3.png' },
  { id: 'p18', name: 'Bega Peanut Butter Smooth 470g', brand: 'Bega', category: 'Dairy', price: 6.00, sku: '841068', color: '#D2691E' },
  { id: 'p19', name: 'Bananas per kg', brand: 'Fresh', category: 'Produce', price: 3.90, sku: '962435', color: '#FFD600', image: '/products/product-1.png' },
  { id: 'p20', name: 'Abbott\'s Village Bakery Bread 750g', brand: 'Abbott\'s', category: 'Bakery', price: 5.50, sku: '962436', color: '#8D6E4C', image: '/products/product-2.png' },
  { id: 'p21', name: 'RSPCA Whole Roast Chicken', brand: 'Woolworths', category: 'Deli', price: 11.00, sku: '174829', color: '#B8860B', image: '/products/product-4.png' },
  { id: 'p22', name: 'Vegan Croissants 4 Pack', brand: 'Woolworths', category: 'Bakery', price: 6.00, sku: '283751', color: '#D2A060', image: '/products/product-5.png' },
  { id: 'p23', name: 'Kiwifruit Loose', brand: 'Fresh', category: 'Produce', price: 0.80, sku: '362518', color: '#689F38', image: '/products/product-6.png' },
  { id: 'p24', name: 'Bundaberg Lemon Lime & Bitters 4x375ml', brand: 'Bundaberg', category: 'Beverages', price: 7.50, sku: '451287', color: '#7CB342', image: '/products/product-7.png' },
  { id: 'p25', name: 'Otway Pasta Fettuccine 400g', brand: 'Otway', category: 'Pantry', price: 5.00, sku: '589301', color: '#A1887F', image: '/products/pasta-fettuccine.svg' },
  { id: 'p26', name: 'Otway Pasta Torchio 400g', brand: 'Otway', category: 'Pantry', price: 5.00, sku: '589302', color: '#8D6E63', image: '/products/pasta-torchio.svg' },
  { id: 'p27', name: 'Otway Pasta Spaghetti 400g', brand: 'Otway', category: 'Pantry', price: 5.00, sku: '589303', color: '#795548', image: '/products/pasta-spaghetti.svg' },
  { id: 'p28', name: 'Chorizo Pork Sausages 500g', brand: 'Woolworths', category: 'Meat', price: 8.00, sku: '673142', color: '#C62828', image: '/products/product-9.png' },
  { id: 'p29', name: 'Strawberries Punnet 250g', brand: 'Fresh', category: 'Produce', price: 4.00, sku: '962437', color: '#FF1744', image: '/products/product-10.png' },
];

export const productCategories = [...new Set(mockProducts.map(p => p.category))];
export const productBrands = [...new Set(mockProducts.map(p => p.brand))];
