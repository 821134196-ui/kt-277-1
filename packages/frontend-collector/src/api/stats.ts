import { opsService, request } from '@/utils/request';
import type { CollectorPerformance } from '@/types';

export async function getOverviewStats(): Promise<any> {
  return request<any>(opsService, {
    method: 'GET',
    url: '/stats/overview',
  });
}

export async function getCollectorPerformance(): Promise<CollectorPerformance[]> {
  return request<CollectorPerformance[]>(opsService, {
    method: 'GET',
    url: '/stats/collectors',
  });
}

export async function getCollectorDetail(id: string): Promise<CollectorPerformance> {
  return request<CollectorPerformance>(opsService, {
    method: 'GET',
    url: `/stats/collectors/${id}`,
  });
}

export async function getTrendData(period: 'day' | 'week' | 'month' | 'year' = 'day'): Promise<any> {
  return request<any>(opsService, {
    method: 'GET',
    url: '/stats/trend',
    params: { period },
  });
}
