import request from '@/utils/request'
import type { Collector, CollectorPerformance } from '@/types'

export const getCollectors = (): Promise<Collector[]> => {
  return request.get('/api/booking/collectors')
}

export const getCollectorPerformance = (): Promise<CollectorPerformance[]> => {
  return request.get('/api/ops/stats/collectors')
}

export const getCollectorDetail = (id: string): Promise<any> => {
  return request.get(`/api/ops/stats/collectors/${id}`)
}
