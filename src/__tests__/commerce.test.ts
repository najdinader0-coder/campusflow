import { addCartItem, cartSubtotal, emptyCart, validateCart } from '../services/cart';
import { isSlotAvailable } from '../services/delivery';
import { deliveryFeeFor } from '../services/money';
import { printingPrice, validatePrint } from '../services/printing';
describe('commerce rules', () => {
  it('enforces one store per cart and stock', () => {
    const cart = addCartItem(emptyCart(), { productId: 'latte', quantity: 1, selectedOptionIds: [] });
    expect(() => addCartItem(cart, { productId: 'bowl', quantity: 1, selectedOptionIds: [] })).toThrow(
      'another store',
    );
    expect(() =>
      addCartItem(emptyCart(), { productId: 'chips', quantity: 21, selectedOptionIds: [] }),
    ).toThrow('Only 20');
  });
  it('uses cents and delivery thresholds', () => {
    const cart = addCartItem(emptyCart(), { productId: 'chips', quantity: 1, selectedOptionIds: [] });
    expect(cartSubtotal(cart)).toBe(125);
    expect(deliveryFeeFor(1000)).toBe(50);
    expect(deliveryFeeFor(1001)).toBe(0);
    expect(validateCart(cart)).toContain('minimum');
  });
  it('calculates and limits printing', () => {
    expect(
      printingPrice({
        documentName: 'Essay',
        pages: 10,
        copies: 2,
        color: false,
        doubleSided: true,
        binding: 'staple',
      }),
    ).toBe(153);
    expect(
      validatePrint({
        documentName: 'Big',
        pages: 101,
        copies: 2,
        color: false,
        doubleSided: false,
        binding: 'none',
      }),
    ).toContain('200');
  });
  it('rejects past delivery slots', () => {
    expect(
      isSlotAvailable('cedar-coffee', '12:30-12:50', '2026-12-21', new Date('2026-12-21T13:00:00+02:00'))
        .available,
    ).toBe(false);
  });
});
