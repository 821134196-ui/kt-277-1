import request from '@/utils/request'
import type { PointsAccount, PaginatedResponse } from '@/types'

export const getPointsAccount = (userId: string): Promise<PointsAccount> => {
  return request.get(`/api/points/points/account/${userId}`)
}

export const getPointsTransactions = (userId: string, params?: {
  page?: number
  pageSize?: number
}): Promise<PaginatedResponse<any>> => {
  return request.get(`/api/points/points/transactions/${userId}`, { params })
}
