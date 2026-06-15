import { orderService, request } from '@/utils/request';
import type { Order, OrderStats, SubmitInspectionParams, AdjustPriceParams, WeighOrderParams } from '@/types';

export async function getOrders(status?: string, collectorId?: string): Promise<Order[]> {
  return request<Order[]>(orderService, {
    method: 'GET',
    url: '/orders',
    params: { status, collectorId },
  });
}

export async function getOrderById(id: string): Promise<Order> {
  return request<Order>(orderService, {
    method: 'GET',
    url: `/orders/${id}`,
  });
}

export async function acceptOrder(orderId: string, collectorId: string): Promise<Order> {
  return request<Order>(orderService, {
    method: 'PUT',
    url: `/orders/${orderId}/accept`,
    data: { collectorId },
  });
}

export async function arriveAtSite(orderId: string): Promise<Order> {
  return request<Order>(orderService, {
    method: 'PUT',
    url: `/orders/${orderId}/arrive`,
  });
}

export async function submitInspection(params: SubmitInspectionParams): Promise<Order> {
  return request<Order>(orderService, {
    method: 'PUT',
    url: `/orders/${params.orderId}/inspect`,
    data: {
      collectorId: params.collectorId,
      overallCondition: params.overallCondition,
      notes: params.notes,
      photos: params.photos,
      itemInspections: params.itemInspections,
    },
  });
}

export async function adjustPrice(params: AdjustPriceParams): Promise<Order> {
  return request<Order>(orderService, {
    method: 'PUT',
    url: `/orders/${params.orderId}/adjust-price`,
    data: {
      collectorId: params.collectorId,
      orderItemId: params.orderItemId,
      newPrice: params.newPrice,
      reason: params.reason,
    },
  });
}

export async function weighOrder(params: WeighOrderParams): Promise<Order> {
  return request<Order>(orderService, {
    method: 'PUT',
    url: `/orders/${params.orderId}/weigh`,
    data: {
      collectorId: params.collectorId,
      orderItemId: params.orderItemId,
      weight: params.weight,
      unit: params.unit,
      pricePerUnit: params.pricePerUnit,
    },
  });
}

export async function confirmPrice(orderId: string, signedBy: string): Promise<Order> {
  return request<Order>(orderService, {
    method: 'PUT',
    url: `/orders/${orderId}/confirm`,
    data: { signedBy },
  });
}

export async function verifyFinalPrice(orderId: string): Promise<{ valid: boolean }> {
  return request<{ valid: boolean }>(orderService, {
    method: 'GET',
    url: `/orders/${orderId}/verify-price`,
  });
}

export async function getOrderStats(collectorId: string): Promise<OrderStats> {
  const orders = await getOrders(undefined, collectorId);
  const today = new Date().toDateString();
  
  const todayOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const pendingPickup = orders.filter((o) => o.status === 'pending_pickup');
  const inProgress = orders.filter((o) => 
    ['picking_up', 'on_site_inspection', 'price_confirmed', 'settling'].includes(o.status)
  );
  const completed = orders.filter((o) => o.status === 'completed');

  return {
    todayOrders: todayOrders.length,
    pendingPickup: pendingPickup.length,
    inProgress: inProgress.length,
    completed: completed.length,
  };
}
