import { orderApi } from './request';
import type { Order, OrderStatus, ApiResponse } from '@/types';

export const getOrders = (status?: OrderStatus, collectorId?: string): Promise<ApiResponse<Order[]>> => {
  return orderApi.get('/orders', { params: { status, collectorId } });
};

export const getOrderById = (id: string): Promise<ApiResponse<Order>> => {
  return orderApi.get(`/orders/${id}`);
};
