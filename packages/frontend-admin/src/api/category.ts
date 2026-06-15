import request from '@/utils/request'
import type { Category, AttributeDefinition } from '@/types'

export const getCategoryTree = (): Promise<Category[]> => {
  return request.get('/api/valuation/categories')
}

export const getCategoryById = (id: string): Promise<Category> => {
  return request.get(`/api/valuation/categories/${id}`)
}

export const getCategoryAttributes = (id: string): Promise<AttributeDefinition[]> => {
  return request.get(`/api/valuation/categories/${id}/attributes`)
}
