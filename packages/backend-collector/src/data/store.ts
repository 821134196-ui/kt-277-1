import { CollectorOrder } from './types';

class OrderStore {
  private orders: Map<string, CollectorOrder> = new Map();

  addOrder(order: CollectorOrder): void {
    this.orders.set(order.id, order);
  }

  getOrder(id: string): CollectorOrder | undefined {
    return this.orders.get(id);
  }

  updateOrder(id: string, updates: Partial<CollectorOrder>): CollectorOrder | undefined {
    const order = this.orders.get(id);
    if (!order) return undefined;
    const updatedOrder = { ...order, ...updates, updatedAt: new Date().toISOString() };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  listOrders(filters?: {
    status?: string;
    collectorId?: string;
  }): CollectorOrder[] {
    let result = Array.from(this.orders.values());
    if (filters?.status) {
      result = result.filter(o => o.status === filters.status);
    }
    if (filters?.collectorId) {
      result = result.filter(o => o.collectorId === filters.collectorId);
    }
    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  clear(): void {
    this.orders.clear();
  }
}

export const orderStore = new OrderStore();
