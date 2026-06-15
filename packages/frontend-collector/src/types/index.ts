export type OrderStatus = 
  | 'pending_pickup' 
  | 'picking_up' 
  | 'on_site_inspection' 
  | 'price_confirmed' 
  | 'settling' 
  | 'completed' 
  | 'cancelled';

export type SettlementMethod = 'cash' | 'transfer' | 'points' | 'mixed';

export type ItemCondition = 'excellent' | 'good' | 'fair' | 'poor';

export type FunctionalStatus = 'working' | 'partially_working' | 'not_working';

export interface Address {
  province: string;
  city: string;
  district: string;
  detail: string;
  longitude?: number;
  latitude?: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  categoryId: string;
  categoryName: string;
  quoteId: string;
  attributes: Record<string, any>;
  estimatedPriceMin: number;
  estimatedPriceMax: number;
  onSitePrice: number;
  finalPrice: number;
  priceAdjusted: boolean;
  priceAdjustmentReason?: string;
  quantity: number;
  weight?: number;
  condition?: ItemCondition;
  inspectionNotes?: string;
  adjustmentHistory?: PriceAdjustmentRecord[];
  weightRecords?: WeightRecord[];
}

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

export interface ItemInspection {
  orderItemId: string;
  condition: ItemCondition;
  functionalStatus: FunctionalStatus;
  notes?: string;
  photos: string[];
}

export interface InspectionResult {
  orderId: string;
  inspectedBy: string;
  inspectedAt: string;
  overallCondition: ItemCondition;
  notes?: string;
  photos: string[];
  itemInspections: ItemInspection[];
}

export interface Order {
  id: string;
  orderNo: string;
  userId: string;
  collectorId?: string;
  appointmentId?: string;
  status: OrderStatus;
  items: OrderItem[];
  totalPrice: number;
  finalPrice: number;
  priceAdjusted: boolean;
  priceAdjustmentReason?: string;
  settlementMethod?: SettlementMethod;
  pointsEarned: number;
  address?: Address;
  contactName: string;
  contactPhone: string;
  remark?: string;
  weight?: number;
  inspectionPhotos?: string[];
  signedBy?: string;
  signedAt?: string;
  createdAt: string;
  updatedAt: string;
  adjustmentHistory?: PriceAdjustmentRecord[];
  weightRecords?: WeightRecord[];
  inspection?: InspectionResult;
  priceHash?: string;
  arrivedAt?: string;
}

export interface OrderStats {
  todayOrders: number;
  pendingPickup: number;
  inProgress: number;
  completed: number;
}

export interface Settlement {
  id: string;
  orderId: string;
  orderNo: string;
  userId: string;
  totalAmount: number;
  cashAmount: number;
  transferAmount: number;
  pointsAmount: number;
  pointsEarned: number;
  method: SettlementMethod;
  transferAccount?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  transactionId?: string;
  invoiceRequested: boolean;
  invoiceId?: string;
  createdAt: string;
  completedAt?: string;
}

export interface Invoice {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  type: 'personal' | 'company';
  title: string;
  taxNumber?: string;
  email: string;
  status: 'requested' | 'issued' | 'failed';
  invoiceNo?: string;
  createdAt: string;
}

export interface Collector {
  id: string;
  name: string;
  phone: string;
  avatar?: string;
  status: 'online' | 'offline' | 'busy';
  serviceArea: string[];
  rating: number;
  orderCount: number;
  skills: string[];
}

export interface CollectorPerformance {
  collectorId: string;
  collectorName: string;
  orderCount: number;
  completedOrders: number;
  totalAmount: number;
  totalWeight: number;
  avgRating: number;
  onTimeRate: number;
  priceAdjustmentRate: number;
  period: string;
}

export interface CollectorSchedule {
  id: string;
  collectorId: string;
  date: string;
  slots: CollectorSlot[];
}

export interface CollectorSlot {
  startTime: string;
  endTime: string;
  status: 'available' | 'booked' | 'rest';
  orderId?: string;
}

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data?: T;
  timestamp: number;
}

export interface AcceptOrderParams {
  orderId: string;
  collectorId: string;
}

export interface SubmitInspectionParams {
  orderId: string;
  collectorId: string;
  overallCondition: ItemCondition;
  notes?: string;
  photos: string[];
  itemInspections: ItemInspection[];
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

export interface ConfirmPriceParams {
  orderId: string;
  signedBy: string;
}

export interface CreateSettlementParams {
  orderId: string;
  method: SettlementMethod;
  pointsUsed?: number;
  transferAccount?: string;
  userId?: string;
}

export interface CreateInvoiceParams {
  orderId: string;
  userId?: string;
  type: 'personal' | 'company';
  title: string;
  taxNumber?: string;
  email: string;
}
