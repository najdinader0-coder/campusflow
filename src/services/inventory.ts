import { products, productsById } from '../data/products';
import type { CartItem, Inventory } from '../types/models';

export function initialInventory(): Inventory {
  return Object.fromEntries(
    products.filter((product) => !product.isService).map((product) => [product.id, product.stock]),
  );
}
export function isTrackedProduct(productId: string): boolean {
  return Boolean(productsById[productId] && !productsById[productId].isService);
}
export function stockForProduct(inventory: Inventory, productId: string): number {
  return isTrackedProduct(productId) ? (inventory[productId] ?? 0) : Number.MAX_SAFE_INTEGER;
}
export function validateInventory(inventory: Inventory, items: CartItem[]): string | undefined {
  const requested: Inventory = {};
  for (const item of items)
    if (isTrackedProduct(item.productId))
      requested[item.productId] = (requested[item.productId] ?? 0) + item.quantity;
  for (const [productId, quantity] of Object.entries(requested))
    if (stockForProduct(inventory, productId) < quantity)
      return `${productsById[productId]?.name ?? 'A product'} has only ${stockForProduct(inventory, productId)} left.`;
}
export function deductInventory(inventory: Inventory, items: CartItem[]): Inventory {
  const error = validateInventory(inventory, items);
  if (error) throw new Error(error);
  const next = { ...inventory };
  for (const item of items)
    if (isTrackedProduct(item.productId))
      next[item.productId] = Math.max(0, (next[item.productId] ?? 0) - item.quantity);
  return next;
}
export function restoreInventory(inventory: Inventory, items: CartItem[]): Inventory {
  const next = { ...inventory };
  const seed = initialInventory();
  for (const item of items)
    if (isTrackedProduct(item.productId))
      next[item.productId] = Math.min(seed[item.productId], (next[item.productId] ?? 0) + item.quantity);
  return next;
}
