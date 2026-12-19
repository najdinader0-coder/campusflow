import { deliveryDates, isSlotAvailable } from '../services/delivery';
describe('delivery scheduling', () => {
  it('offers today and future campus dates', () => {
    const dates = deliveryDates(new Date('2026-12-21T08:00:00+02:00'));
    expect(dates).toHaveLength(3);
    expect(dates[1] > dates[0]).toBe(true);
  });
  it('allows a future slot when the store is open', () =>
    expect(
      isSlotAvailable('cedar-coffee', '10:00-10:20', '2026-12-22', new Date('2026-12-21T18:00:00+02:00'))
        .available,
    ).toBe(true));
  it('rejects a same-day slot without preparation time', () =>
    expect(
      isSlotAvailable('cedar-coffee', '10:00-10:20', '2026-12-21', new Date('2026-12-21T09:45:00+02:00'))
        .reason,
    ).toContain('Preparation'));
  it('honors closed campus days', () =>
    expect(
      isSlotAvailable('cedar-coffee', '10:00-10:20', '2026-12-20', new Date('2026-12-19T08:00:00+02:00'))
        .reason,
    ).toContain('unavailable'));
});
