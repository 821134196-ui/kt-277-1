import request from '@/utils/request'
import type {
  RecycleStats,
  CategoryStats,
  CollectorPerformance,
  TrendDataPoint,
} from '@/types'

export const getOverviewStats = (): Promise<RecycleStats> => {
  return request.get('/api/ops/stats/overview')
}

export const getCategoryStats = (): Promise<CategoryStats[]> => {
  return request.get('/api/ops/stats/categories')
}

export const getTrendData = (period: 'day' | 'week' | 'month' | 'year' = 'day'): Promise<TrendDataPoint[]> => {
  return request.get('/api/ops/stats/trend', { params: { period } })
}

export const getCollectorPerformanceList = (): Promise<CollectorPerformance[]> => {
  return request.get('/api/ops/stats/collectors')
}

export const getUserStats = (): Promise<any> => {
  return request.get('/api/ops/stats/users')
}
