import type { CampusStore } from '../types/models';
import { campusTime } from './campusTime';

export type StoreAvailability = { isOpen: boolean; label: string; detail: string };

export function getStoreAvailability(store: CampusStore, now = new Date()): StoreAvailability {
  const time = campusTime(now);
  const day = time.weekday;
  const hour = time.minutes / 60;
  if (store.hours.closedDays?.includes(day))
    return { isOpen: false, label: 'Closed today', detail: 'Back on the next campus day' };
  if (hour < store.hours.open)
    return { isOpen: false, label: 'Opens later', detail: `Opens at ${formatHour(store.hours.open)}` };
  if (hour >= store.hours.close)
    return { isOpen: false, label: 'Closed', detail: `Opens tomorrow at ${formatHour(store.hours.open)}` };
  return { isOpen: true, label: 'Open now', detail: `Until ${formatHour(store.hours.close)}` };
}

function formatHour(hour: number) {
  return `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`;
}
