import { pointsApi } from './request';
import type { PointsAccount, PointsTransaction, ExchangeProduct, DonationProject, PaginatedResponse, ApiResponse, PaginationParams } from '@/types';

export const getPointsAccount = (userId: string): Promise<ApiResponse<PointsAccount>> => {
  return pointsApi.get(`/points/account/${userId}`);
};

export const getPointsTransactions = (
  userId: string,
  params?: PaginationParams
): Promise<ApiResponse<PaginatedResponse<PointsTransaction>>> => {
  return pointsApi.get('/points/transactions', { params: { userId, ...params } });
};

export const getMallProducts = (
  category?: string,
  params?: PaginationParams
): Promise<ApiResponse<PaginatedResponse<ExchangeProduct>>> => {
  return pointsApi.get('/mall/products', { params: { category, ...params } });
};

export const exchangeProduct = (userId: string, productId: string): Promise<ApiResponse<{ orderId: string }>> => {
  return pointsApi.post('/mall/exchange', { userId, productId });
};

export const getDonationProjects = (
  status?: string,
  params?: PaginationParams
): Promise<ApiResponse<PaginatedResponse<DonationProject>>> => {
  return pointsApi.get('/donation/projects', { params: { status, ...params } });
};

export const donate = (userId: string, projectId: string, amount: number): Promise<ApiResponse<{ transactionId: string }>> => {
  return pointsApi.post('/donation/donate', { userId, projectId, amount });
};
