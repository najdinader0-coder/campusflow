import { loadUserData, saveUserData } from '../services/storage';
import type { UserData } from '../types/models';

const data = (walletCents: number): UserData => ({
  cart: { storeId: null, items: [] },
  walletCents,
  transactions: [],
  orders: [],
  locations: [],
});

describe('per-user persistence', () => {
  it('keeps local data isolated and available after a reload', async () => {
    await saveUserData('student-a', data(1800));
    await saveUserData('student-b', data(3200));
    expect((await loadUserData('student-a'))?.walletCents).toBe(1800);
    expect((await loadUserData('student-b'))?.walletCents).toBe(3200);
  });
  it('persists an updated tracking status', async () => {
    const order = {
      id: 'CF-track',
      storeId: 'cedar-coffee',
      items: [],
      subtotalCents: 250,
      deliveryFeeCents: 50,
      totalCents: 300,
      location: { id: 'loc-1', building: 'Library', room: '1', label: 'Library room 1' },
      slot: '10:00-10:20',
      deliveryDate: '2026-12-21',
      paymentMethod: 'cash' as const,
      status: 'On the Way' as const,
      createdAt: '2026-12-21T09:00:00.000Z',
      courierName: 'Maya R.',
    };
    await saveUserData('tracking-user', { ...data(1000), orders: [order] });
    expect((await loadUserData('tracking-user'))?.orders[0].status).toBe('On the Way');
  });
});
