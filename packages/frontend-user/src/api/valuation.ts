import { valuationApi } from './request';
import type { Category, AttributeDefinition, ValuationRequest, ValuationResult, ApiResponse } from '@/types';

export const getCategories = (): Promise<ApiResponse<Category[]>> => {
  return valuationApi.get('/categories');
};

export const getCategoryById = (id: string): Promise<ApiResponse<Category>> => {
  return valuationApi.get(`/categories/${id}`);
};

export const getAttributesByCategoryId = (id: string): Promise<ApiResponse<AttributeDefinition[]>> => {
  return valuationApi.get(`/categories/${id}/attributes`);
};

export const calculateValuation = (data: ValuationRequest): Promise<ApiResponse<ValuationResult>> => {
  return valuationApi.post('/valuation', data);
};

export const getValuationByQuoteId = (quoteId: string): Promise<ApiResponse<ValuationResult>> => {
  return valuationApi.get(`/valuation/${quoteId}`);
};
