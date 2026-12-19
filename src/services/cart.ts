import { productsById } from '../data/products';
import type { Cart, CartItem, Inventory } from '../types/models';
import { stockForProduct, validateInventory } from './inventory';
import { deliveryFeeFor } from './money';
export const emptyCart = (): Cart => ({ storeId: null, items: [] });
export function itemUnitPrice(item: CartItem): number {
  const product = productsById[item.productId];
  if (item.unitPriceCents !== undefined) return item.unitPriceCents;
  return (
    product.priceCents +
    (product.options
      ?.filter((option) => item.selectedOptionIds.includes(option.id))
      .reduce((sum, option) => sum + option.priceCents, 0) ?? 0)
  );
}
export function cartSubtotal(cart: Cart): number {
  return cart.items.reduce((sum, item) => sum + itemUnitPrice(item) * item.quantity, 0);
}
export function cartTotal(cart: Cart): number {
  const subtotal = cartSubtotal(cart);
  return subtotal + deliveryFeeFor(subtotal);
}
export function addCartItem(cart: Cart, item: CartItem, inventory?: Inventory): Cart {
  const product = productsById[item.productId];
  if (!product) throw new Error('This product is no longer available.');
  const stock = inventory ? stockForProduct(inventory, item.productId) : product.stock;
  if (!product.isService && stock < item.quantity) throw new Error(`Only ${stock} available right now.`);
  if (cart.storeId && cart.storeId !== product.storeId)
    throw new Error('Your cart contains items from another store. Clear it before switching stores.');
  const existing = cart.items.find(
    (entry) =>
      entry.productId === item.productId && entry.selectedOptionIds.join() === item.selectedOptionIds.join(),
  );
  if (existing && !product.isService && existing.quantity + item.quantity > stock)
    throw new Error(`Only ${stock} available right now.`);
  if (existing)
    return {
      storeId: product.storeId,
      items: cart.items.map((entry) =>
        entry === existing
          ? {
              ...entry,
              quantity: entry.quantity + item.quantity,
            }
          : entry,
      ),
    };
  return { storeId: product.storeId, items: [...cart.items, item] };
}
export function updateCartQuantity(
  cart: Cart,
  productId: string,
  quantity: number,
  inventory?: Inventory,
): Cart {
  if (quantity <= 0) {
    const items = cart.items.filter((item) => item.productId !== productId);
    return { storeId: items.length ? cart.storeId : null, items };
  }
  const product = productsById[productId];
  const stock = product && inventory ? stockForProduct(inventory, productId) : (product?.stock ?? 0);
  if (!product || (!product.isService && quantity > stock))
    throw new Error(`Only ${stock} available right now.`);
  return {
    ...cart,
    items: cart.items.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
  };
}
export function validateCart(cart: Cart, inventory?: Inventory): string | undefined {
  const subtotal = cartSubtotal(cart);
  if (!cart.items.length) return 'Your cart is empty.';
  if (subtotal < 200) return 'A minimum subtotal of $2.00 is required.';
  for (const item of cart.items)
    if (!productsById[item.productId]) return 'One or more products are no longer available.';
  if (inventory) return validateInventory(inventory, cart.items);
  for (const item of cart.items)
    if (!productsById[item.productId].isService && productsById[item.productId].stock < item.quantity)
      return 'One or more products are no longer in stock.';
}
