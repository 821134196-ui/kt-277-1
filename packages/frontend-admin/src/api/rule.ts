import request from '@/utils/request'
import type { ValuationRule } from '@/types'

export const getRules = (categoryId?: string): Promise<ValuationRule[]> => {
  return request.get('/api/valuation/rules', {
    params: categoryId ? { categoryId } : {},
  })
}

export const createRule = (data: Omit<ValuationRule, 'id'>): Promise<ValuationRule> => {
  return request.post('/api/valuation/rules', data)
}

export const updateRule = (id: string, data: Partial<ValuationRule>): Promise<ValuationRule> => {
  return request.put(`/api/valuation/rules/${id}`, data)
}

export const deleteRule = (id: string): Promise<void> => {
  return request.delete(`/api/valuation/rules/${id}`)
}
