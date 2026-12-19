import { campusStores } from '../data/stores';
import { addCampusDays, campusTime, weekdayForDate } from './campusTime';
export const deliverySlots = [
  '09:00-09:20',
  '10:00-10:20',
  '12:30-12:50',
  '13:30-13:50',
  '15:00-15:20',
  '17:00-17:20',
];
export const PREPARATION_MINUTES = 30;
export function deliveryDates(now = new Date()): string[] {
  const today = campusTime(now).date;
  return [today, addCampusDays(today, 1), addCampusDays(today, 2)];
}
export function slotStartMinutes(slot: string): number {
  const match = /^(\d{2}):(\d{2})-/.exec(slot);
  return match ? Number(match[1]) * 60 + Number(match[2]) : Number.NaN;
}
export function isSlotAvailable(
  storeId: string,
  slot: string,
  date: string,
  now = new Date(),
): { available: boolean; reason?: string } {
  const store = campusStores.find((item) => item.id === storeId);
  if (!store) return { available: false, reason: 'Store unavailable.' };
  if (store.hours.closedDays?.includes(weekdayForDate(date)))
    return { available: false, reason: 'Store unavailable on this date.' };
  const start = slotStartMinutes(slot);
  if (Number.isNaN(start)) return { available: false, reason: 'Invalid delivery slot.' };
  const current = campusTime(now);
  if (date < current.date) return { available: false, reason: 'This delivery date has passed.' };
  if (date === current.date && start <= current.minutes)
    return { available: false, reason: 'This delivery time has passed.' };
  if (date === current.date && start < current.minutes + PREPARATION_MINUTES)
    return { available: false, reason: 'Preparation time is insufficient.' };
  if (start < store.hours.open * 60 || start + 20 > store.hours.close * 60)
    return { available: false, reason: 'Store is closed during this slot.' };
  return { available: true };
}
