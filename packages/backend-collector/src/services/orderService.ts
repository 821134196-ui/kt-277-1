import { OrderStatus } from '@recycle/api-contracts';
import { orderStore } from '../data/store';
import {
  CollectorOrder,
  PriceAdjustmentRecord,
  WeightRecord,
  InspectionResult,
  ItemInspection,
} from '../data/types';
import { generatePriceHash, verifyPriceHash } from '../utils/priceHash';

export interface AcceptOrderParams {
  orderId: string;
  collectorId: string;
}

export interface InspectOrderParams {
  orderId: string;
  collectorId: string;
  overallCondition: 'excellent' | 'good' | 'fair' | 'poor';
  notes?: string;
  photos: string[];
  itemInspections: Array<{
    orderItemId: string;
    condition: 'excellent' | 'good' | 'fair' | 'poor';
    functionalStatus: 'working' | 'partially_working' | 'not_working';
    notes?: string;
    photos: string[];
    onSitePrice?: number;
  }>;
}

export interface AdjustPriceParams {
  orderId: string;
  collectorId: string;
  orderItemId?: string;
  newPrice: number;
  reason: string;
}

export interface WeighOrderParams {
  orderId: string;
  collectorId: string;
  orderItemId?: string;
  weight: number;
  unit: string;
  pricePerUnit: number;
}

export interface ConfirmOrderParams {
  orderId: string;
  signedBy: string;
}

class OrderService {
  listOrders(status?: string, collectorId?: string): CollectorOrder[] {
    return orderStore.listOrders({ status, collectorId });
  }

  getOrder(id: string): CollectorOrder | undefined {
    return orderStore.getOrder(id);
  }

  acceptOrder(params: AcceptOrderParams): CollectorOrder | null {
    const order = orderStore.getOrder(params.orderId);
    if (!order) return null;
    if (order.status !== 'pending_pickup') return null;

    const updatedOrder = orderStore.updateOrder(params.orderId, {
      collectorId: params.collectorId,
      status: 'picking_up',
    });

    return updatedOrder || null;
  }

  arriveAtSite(orderId: string): CollectorOrder | null {
    const order = orderStore.getOrder(orderId);
    if (!order) return null;
    if (order.status !== 'picking_up') return null;

    const updatedOrder = orderStore.updateOrder(orderId, {
      status: 'on_site_inspection' as OrderStatus,
      arrivedAt: new Date().toISOString(),
    });

    return updatedOrder || null;
  }

  submitInspection(params: InspectOrderParams): CollectorOrder | null {
    const order = orderStore.getOrder(params.orderId);
    if (!order) return null;
    if (order.status !== 'on_site_inspection') return null;

    const updatedItems = order.items.map(item => {
      const inspection = params.itemInspections.find(i => i.orderItemId === item.id);
      if (inspection && inspection.onSitePrice !== undefined) {
        return {
          ...item,
          condition: inspection.condition,
          inspectionNotes: inspection.notes,
          onSitePrice: inspection.onSitePrice,
        };
      }
      if (inspection) {
        return {
          ...item,
          condition: inspection.condition,
          inspectionNotes: inspection.notes,
          onSitePrice: item.estimatedPriceMax,
        };
      }
      return item;
    });

    const totalOnSitePrice = updatedItems.reduce((sum, item) => sum + item.onSitePrice * item.quantity, 0);

    const inspection: InspectionResult = {
      orderId: params.orderId,
      inspectedBy: params.collectorId,
      inspectedAt: new Date().toISOString(),
      overallCondition: params.overallCondition,
      notes: params.notes,
      photos: params.photos,
      itemInspections: params.itemInspections.map(i => ({
        orderItemId: i.orderItemId,
        condition: i.condition,
        functionalStatus: i.functionalStatus,
        notes: i.notes,
        photos: i.photos,
      })),
    };

    const updatedOrder = orderStore.updateOrder(params.orderId, {
      items: updatedItems,
      totalPrice: totalOnSitePrice,
      inspection,
      inspectionPhotos: params.photos,
    });

    return updatedOrder || null;
  }

  adjustPrice(params: AdjustPriceParams): CollectorOrder | null {
    const order = orderStore.getOrder(params.orderId);
    if (!order) return null;
    if (!['on_site_inspection', 'price_confirmed'].includes(order.status)) return null;
    if (!params.reason || params.reason.trim() === '') return null;

    let updatedItems = [...order.items];
    let newTotalPrice = 0;

    const adjustmentRecord: PriceAdjustmentRecord = {
      id: `adj-${Date.now()}`,
      orderId: params.orderId,
      orderItemId: params.orderItemId,
      oldPrice: 0,
      newPrice: params.newPrice,
      reason: params.reason,
      adjustedBy: params.collectorId,
      adjustedAt: new Date().toISOString(),
    };

    if (params.orderItemId) {
      updatedItems = order.items.map(item => {
        if (item.id === params.orderItemId) {
          adjustmentRecord.oldPrice = item.finalPrice || item.onSitePrice || item.estimatedPriceMax;
          return {
            ...item,
            finalPrice: params.newPrice,
            priceAdjusted: true,
            priceAdjustmentReason: params.reason,
            adjustmentHistory: [
              ...(item as any).adjustmentHistory || [],
              adjustmentRecord,
            ],
          };
        }
        return item;
      });
    } else {
      adjustmentRecord.oldPrice = order.finalPrice || order.totalPrice;
    }

    newTotalPrice = updatedItems.reduce((sum, item) => {
      const price = item.finalPrice || item.onSitePrice || item.estimatedPriceMax;
      return sum + price * item.quantity;
    }, 0);

    const hasItemLevelAdjustment = updatedItems.some(item => item.priceAdjusted);
    const newFinalPrice = params.orderItemId ? newTotalPrice : params.newPrice;

    const updatedOrder = orderStore.updateOrder(params.orderId, {
      items: updatedItems,
      totalPrice: newTotalPrice,
      finalPrice: newFinalPrice,
      priceAdjusted: hasItemLevelAdjustment || !params.orderItemId,
      priceAdjustmentReason: !params.orderItemId ? params.reason : order.priceAdjustmentReason,
      adjustmentHistory: [...order.adjustmentHistory, adjustmentRecord],
    });

    return updatedOrder || null;
  }

  weighOrder(params: WeighOrderParams): CollectorOrder | null {
    const order = orderStore.getOrder(params.orderId);
    if (!order) return null;
    if (order.status !== 'on_site_inspection') return null;

    const totalPrice = params.weight * params.pricePerUnit;

    const weightRecord: WeightRecord = {
      id: `weight-${Date.now()}`,
      orderId: params.orderId,
      orderItemId: params.orderItemId,
      weight: params.weight,
      unit: params.unit,
      pricePerUnit: params.pricePerUnit,
      totalPrice,
      weighedBy: params.collectorId,
      weighedAt: new Date().toISOString(),
    };

    let updatedItems = [...order.items];
    if (params.orderItemId) {
      updatedItems = order.items.map(item => {
        if (item.id === params.orderItemId) {
          return {
            ...item,
            weight: params.weight,
            onSitePrice: totalPrice,
            weightRecords: [...(item as any).weightRecords || [], weightRecord],
          };
        }
        return item;
      });
    }

    const newTotalPrice = updatedItems.reduce((sum, item) => {
      const price = item.onSitePrice || item.estimatedPriceMax;
      return sum + price * item.quantity;
    }, 0);

    const updatedOrder = orderStore.updateOrder(params.orderId, {
      items: updatedItems,
      weight: params.weight,
      totalPrice: newTotalPrice,
      weightRecords: [...order.weightRecords, weightRecord],
    });

    return updatedOrder || null;
  }

  confirmPrice(params: ConfirmOrderParams): CollectorOrder | null {
    const order = orderStore.getOrder(params.orderId);
    if (!order) return null;
    if (order.status !== 'on_site_inspection') return null;

    const finalPrice = order.totalPrice;
    const now = new Date().toISOString();
    const priceHash = generatePriceHash(params.orderId, finalPrice, now);

    const updatedItems = order.items.map(item => ({
      ...item,
      finalPrice: item.finalPrice || item.onSitePrice || item.estimatedPriceMax,
    }));

    const updatedOrder = orderStore.updateOrder(params.orderId, {
      status: 'price_confirmed' as OrderStatus,
      finalPrice,
      signedBy: params.signedBy,
      signedAt: now,
      priceHash,
      items: updatedItems,
    });

    return updatedOrder || null;
  }

  verifyFinalPrice(orderId: string): boolean {
    const order = orderStore.getOrder(orderId);
    if (!order || !order.priceHash || !order.signedAt) return false;
    return verifyPriceHash(orderId, order.finalPrice, order.signedAt, order.priceHash);
  }
}

export const orderService = new OrderService();
