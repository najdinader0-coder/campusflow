import { campusStores } from '../data/stores';
import { getStoreAvailability } from '../services/storeAvailability';
describe('store availability', () => {
  const coffee = campusStores[0];
  it('is open during its published hours', () =>
    expect(getStoreAvailability(coffee, new Date(2026, 11, 21, 10)).isOpen).toBe(true));
  it('is closed before opening', () =>
    expect(getStoreAvailability(coffee, new Date(2026, 11, 21, 6)).isOpen).toBe(false));
  it('honors closed days', () =>
    expect(getStoreAvailability(coffee, new Date(2026, 11, 20, 10)).label).toBe('Closed today'));
});
