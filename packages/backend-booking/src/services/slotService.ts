import { AppointmentSlot } from '@recycle/api-contracts';
import { store } from '../data/store';

export function getSlotsByDate(date: string): AppointmentSlot[] {
  return store.slots.filter((slot) => slot.date === date);
}

export function getSlot(date: string, startTime: string, endTime: string): AppointmentSlot | undefined {
  return store.slots.find(
    (slot) => slot.date === date && slot.startTime === startTime && slot.endTime === endTime,
  );
}

export function getSlotById(slotId: string): AppointmentSlot | undefined {
  return store.slots.find((slot) => (slot as any).id === slotId);
}

export function isSlotAvailable(slot: AppointmentSlot): boolean {
  return slot.booked < slot.capacity;
}

export function incrementSlotBooked(date: string, startTime: string, endTime: string): boolean {
  const slot = getSlot(date, startTime, endTime);
  if (!slot) return false;
  if (slot.booked >= slot.capacity) return false;
  slot.booked += 1;
  return true;
}

export function decrementSlotBooked(date: string, startTime: string, endTime: string): boolean {
  const slot = getSlot(date, startTime, endTime);
  if (!slot) return false;
  if (slot.booked > 0) {
    slot.booked -= 1;
    return true;
  }
  return false;
}
