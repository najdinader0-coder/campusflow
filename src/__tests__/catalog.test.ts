import { products } from '../data/products';
import { campusStores } from '../data/stores';
describe('catalog integrity', () => {
  it('maps every product to an existing store with valid sale data', () => {
    const storeIds = new Set(campusStores.map((store) => store.id));
    const ids = new Set<string>();
    for (const product of products) {
      expect(storeIds.has(product.storeId)).toBe(true);
      expect(ids.has(product.id)).toBe(false);
      ids.add(product.id);
      expect(product.category.length).toBeGreaterThan(0);
      expect(product.priceCents).toBeGreaterThanOrEqual(0);
      expect(product.stock).toBeGreaterThanOrEqual(0);
      expect(product.imageUrl).toMatch(/^https:\/\/images\.unsplash\.com\//);
    }
  });
  it('gives every storefront a purchasable item or service', () => {
    for (const store of campusStores)
      expect(products.some((product) => product.storeId === store.id)).toBe(true);
  });
  it('filters North Bite burgers and search correctly', () => {
    const northBite = products.filter((product) => product.storeId === 'north-bite');
    expect(northBite.filter((product) => product.category === 'Burgers')).toHaveLength(2);
    expect(northBite.filter((product) => product.name.toLowerCase().includes('burger'))).toHaveLength(2);
  });
});
