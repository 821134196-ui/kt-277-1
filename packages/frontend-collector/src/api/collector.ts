import { bookingService, request } from '@/utils/request';
import type { Collector, CollectorSchedule } from '@/types';

export async function getCollectors(): Promise<Collector[]> {
  return request<Collector[]>(bookingService, {
    method: 'GET',
    url: '/collectors',
  });
}

export async function getCollectorSchedules(date?: string, collectorId?: string): Promise<CollectorSchedule[]> {
  return request<CollectorSchedule[]>(bookingService, {
    method: 'GET',
    url: '/collectors/schedules',
    params: { date, collectorId },
  });
}

export async function setCollectorSchedule(params: {
  collectorId: string;
  date: string;
  slots: any[];
}): Promise<CollectorSchedule> {
  return request<CollectorSchedule>(bookingService, {
    method: 'POST',
    url: '/collectors/schedules',
    data: params,
  });
}
