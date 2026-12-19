import type { Order, OrderStatus } from '../types/models';
import { campusTime } from './campusTime';

function slotMinutes(slot: string, end = false): number {
  const match = new RegExp(`\\d{2}:\\d{2}${end ? '$' : '-'}`).exec(slot);
  if (!match) return Number.NaN;
  const value = match[0].replace('-', '');
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}
function compareCampusDateTime(date: string, minutes: number, now: Date): number {
  const current = campusTime(now);
  if (date < current.date) return -1;
  if (date > current.date) return 1;
  return minutes - current.minutes;
}

/** Progresses only when the scheduled campus delivery window reaches each valid stage. */
export function statusForScheduledOrder(order: Order, now = new Date()): OrderStatus {
  if (order.status === 'Cancelled') return 'Cancelled';
  const start = slotMinutes(order.slot);
  const end = slotMinutes(order.slot, true);
  if (Number.isNaN(start) || Number.isNaN(end)) return 'Received';
  if (compareCampusDateTime(order.deliveryDate, start - 30, now) > 0) return 'Received';
  if (compareCampusDateTime(order.deliveryDate, start - 10, now) > 0) return 'Preparing';
  if (compareCampusDateTime(order.deliveryDate, end, now) > 0) return 'On the Way';
  return 'Delivered';
}

export function advanceOrderStatuses(orders: Order[], now = new Date()): Order[] {
  let changed = false;
  const nextOrders = orders.map((order) => {
    if (order.status === 'Cancelled' || order.status === 'Delivered') return order;
    const status = statusForScheduledOrder(order, now);
    if (status === order.status) return order;
    changed = true;
    return { ...order, status };
  });
  return changed ? nextOrders : orders;
}
