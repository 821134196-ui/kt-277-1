import { Order, OrderItem } from '@recycle/api-contracts';

export interface PriceAdjustmentRecord {
  id: string;
  orderId: string;
  orderItemId?: string;
  oldPrice: number;
  newPrice: number;
  reason: string;
  adjustedBy: string;
  adjustedAt: string;
}

export interface WeightRecord {
  id: string;
  orderId: string;
  orderItemId?: string;
  weight: number;
  unit: string;
  pricePerUnit: number;
  totalPrice: number;
  weighedBy: string;
  weighedAt: string;
}

export interface InspectionResult {
  orderId: string;
  inspectedBy: string;
  inspectedAt: string;
  overallCondition: 'excellent' | 'good' | 'fair' | 'poor';
  notes?: string;
  photos: string[];
  itemInspections: ItemInspection[];
}

export interface ItemInspection {
  orderItemId: string;
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  functionalStatus: 'working' | 'partially_working' | 'not_working';
  notes?: string;
  photos: string[];
}

export interface CollectorOrder extends Order {
  adjustmentHistory: PriceAdjustmentRecord[];
  weightRecords: WeightRecord[];
  inspection?: InspectionResult;
  priceHash?: string;
  arrivedAt?: string;
}

export interface CollectorOrderItem extends OrderItem {
  adjustmentHistory: PriceAdjustmentRecord[];
  weightRecords: WeightRecord[];
}
