export const formatMoney = (cents: number) => `$${(cents / 100).toFixed(2)}`;
export const deliveryFeeFor = (subtotalCents: number) => (subtotalCents > 1000 ? 0 : 50);
