import { Collector, CollectorSchedule, CollectorSlot } from '@recycle/api-contracts';
import { store } from '../data/store';
import { v4 as uuidv4 } from 'uuid';

export function getCollectors(): Collector[] {
  return store.collectors;
}

export function getCollectorById(id: string): Collector | undefined {
  return store.collectors.find((c) => c.id === id);
}

export function getCollectorSchedules(date?: string, collectorId?: string): CollectorSchedule[] {
  let schedules = [...store.collectorSchedules];

  if (date) {
    schedules = schedules.filter((s) => s.date === date);
  }
  if (collectorId) {
    schedules = schedules.filter((s) => s.collectorId === collectorId);
  }

  return schedules;
}

export interface SetCollectorScheduleParams {
  collectorId: string;
  date: string;
  slots: Omit<CollectorSlot, 'orderId'>[];
}

export function setCollectorSchedule(
  params: SetCollectorScheduleParams,
): CollectorSchedule | null {
  const collector = getCollectorById(params.collectorId);
  if (!collector) return null;

  let schedule = store.collectorSchedules.find(
    (s) => s.collectorId === params.collectorId && s.date === params.date,
  );

  if (schedule) {
    schedule.slots = params.slots.map((slot) => ({
      ...slot,
      orderId: undefined,
    }));
  } else {
    schedule = {
      id: uuidv4(),
      collectorId: params.collectorId,
      date: params.date,
      slots: params.slots.map((slot) => ({
        ...slot,
        orderId: undefined,
      })),
    };
    store.collectorSchedules.push(schedule);
  }

  return schedule;
}

export function getAvailableCollectors(date: string, startTime: string, endTime: string): Collector[] {
  const availableCollectorIds: string[] = [];

  store.collectorSchedules
    .filter((s) => s.date === date)
    .forEach((schedule) => {
      const hasAvailableSlot = schedule.slots.some(
        (slot) =>
          slot.startTime <= startTime && slot.endTime >= endTime && slot.status === 'available',
      );
      if (hasAvailableSlot) {
        availableCollectorIds.push(schedule.collectorId);
      }
    });

  return store.collectors.filter((c) => availableCollectorIds.includes(c.id));
}
