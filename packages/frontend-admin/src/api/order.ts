import request from '@/utils/request'
import type { Order, PaginatedResponse } from '@/types'

export const getOrders = (params?: {
  status?: string
  page?: number
  pageSize?: number
}): Promise<Order[]> => {
  return request.get('/api/order/orders', { params })
}

export const getOrderById = (id: string): Promise<Order> => {
  return request.get(`/api/order/orders/${id}`)
}
