import { advanceOrderStatuses, statusForScheduledOrder } from '../services/orderStatus';
import type { Order } from '../types/models';
const order: Order = {
  id: 'CF-1',
  storeId: 'cedar-coffee',
  items: [],
  subtotalCents: 250,
  deliveryFeeCents: 50,
  totalCents: 300,
  location: { id: 'loc-1', building: 'Library', room: '12', label: 'Library room 12' },
  slot: '17:00-17:20',
  deliveryDate: '2026-01-01',
  paymentMethod: 'cash',
  status: 'Received',
  createdAt: '2026-01-01T10:00:00.000Z',
  courierName: 'Maya R.',
};
describe('scheduled order status advancement', () => {
  it('keeps a future order received until the prep window', () =>
    expect(
      statusForScheduledOrder(
        { ...order, deliveryDate: '2026-01-02' },
        new Date('2026-01-01T16:50:00+02:00'),
      ),
    ).toBe('Received'));
  it('uses the selected delivery window for all stages', () => {
    expect(statusForScheduledOrder(order, new Date('2026-01-01T16:29:00+02:00'))).toBe('Received');
    expect(statusForScheduledOrder(order, new Date('2026-01-01T16:30:00+02:00'))).toBe('Preparing');
    expect(statusForScheduledOrder(order, new Date('2026-01-01T16:50:00+02:00'))).toBe('On the Way');
    expect(statusForScheduledOrder(order, new Date('2026-01-01T17:20:00+02:00'))).toBe('Delivered');
  });
  it('never advances cancelled orders and only persists changed statuses', () => {
    const cancelled = { ...order, status: 'Cancelled' as const };
    expect(statusForScheduledOrder(cancelled, new Date('2026-01-01T18:00:00+02:00'))).toBe('Cancelled');
    expect(advanceOrderStatuses([cancelled], new Date('2026-01-01T18:00:00+02:00'))[0]).toBe(cancelled);
  });
});
