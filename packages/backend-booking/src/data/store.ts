import { Appointment, AppointmentSlot, Collector, CollectorSchedule } from '@recycle/api-contracts';
import { initialSlots, initialCollectors, initialCollectorSchedules } from './initialData';

export interface AppStore {
  slots: AppointmentSlot[];
  appointments: Appointment[];
  collectors: Collector[];
  collectorSchedules: CollectorSchedule[];
}

export const store: AppStore = {
  slots: initialSlots,
  appointments: [],
  collectors: initialCollectors,
  collectorSchedules: initialCollectorSchedules,
};
