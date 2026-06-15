import request from '@/utils/request'
import type { RecycleFlow, PaginatedResponse, CarbonReductionStats } from '@/types'

export const getFlows = (params?: {
  orderId?: string
  categoryId?: string
  destination?: string
  page?: number
  pageSize?: number
}): Promise<PaginatedResponse<RecycleFlow>> => {
  return request.get('/api/flow/flows', { params })
}

export const getFlowById = (id: string): Promise<RecycleFlow> => {
  return request.get(`/api/flow/flows/${id}`)
}

export const getFlowsByOrderId = (orderId: string): Promise<RecycleFlow[]> => {
  return request.get(`/api/flow/flows/order/${orderId}`)
}

export const getCarbonStats = (params?: {
  startDate?: string
  endDate?: string
}): Promise<CarbonReductionStats> => {
  return request.get('/api/flow/stats/carbon', { params })
}

export const getCarbonStatsByCategory = (params?: {
  startDate?: string
  endDate?: string
}): Promise<any[]> => {
  return request.get('/api/flow/stats/carbon/by-category', { params })
}

export const getCarbonStatsByDestination = (params?: {
  startDate?: string
  endDate?: string
}): Promise<any[]> => {
  return request.get('/api/flow/stats/carbon/by-destination', { params })
}
