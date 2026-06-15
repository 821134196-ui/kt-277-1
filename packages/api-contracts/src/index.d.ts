export interface Category {
    id: string;
    name: string;
    parentId: string | null;
    level: number;
    sort: number;
    icon?: string;
    description?: string;
    children?: Category[];
    attributes?: AttributeDefinition[];
}
export interface AttributeDefinition {
    id: string;
    categoryId: string;
    name: string;
    type: 'single_select' | 'multi_select' | 'number' | 'text' | 'boolean';
    required: boolean;
    sort: number;
    options?: AttributeOption[];
    description?: string;
    affectsPrice: boolean;
}
export interface AttributeOption {
    id: string;
    label: string;
    value: string;
    priceModifier?: number;
    sort: number;
}
export interface ValuationRequest {
    categoryId: string;
    attributes: Record<string, string | string[] | number | boolean>;
}
export interface ValuationResult {
    categoryId: string;
    categoryName: string;
    priceMin: number;
    priceMax: number;
    priceSuggested: number;
    priceUnit: string;
    marketTrend: 'up' | 'down' | 'stable';
    marketChange: number;
    valuationFactors: ValuationFactor[];
    rulesApplied: string[];
    validFor: number;
    quoteId: string;
}
export interface ValuationFactor {
    name: string;
    impact: 'positive' | 'negative' | 'neutral';
    description: string;
    value?: number;
}
export interface ValuationRule {
    id: string;
    name: string;
    categoryId: string;
    type: 'base_price' | 'attribute_modifier' | 'condition_modifier' | 'market_modifier';
    condition: RuleCondition;
    action: RuleAction;
    priority: number;
    enabled: boolean;
    description?: string;
}
export interface RuleCondition {
    attributeId?: string;
    operator: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'in' | 'between';
    value: any;
    logic?: 'AND' | 'OR';
    conditions?: RuleCondition[];
}
export interface RuleAction {
    type: 'set_base_price' | 'add_amount' | 'multiply_ratio' | 'set_min_price' | 'set_max_price';
    value: number;
    unit?: string;
}
export type AppointmentType = 'home_pickup' | 'store_dropoff' | 'mail_in';
export type AppointmentStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
export interface AppointmentSlot {
    date: string;
    startTime: string;
    endTime: string;
    capacity: number;
    booked: number;
    collectorIds?: string[];
}
export interface Appointment {
    id: string;
    orderId?: string;
    userId: string;
    type: AppointmentType;
    status: AppointmentStatus;
    categoryId: string;
    items: AppointmentItem[];
    address?: Address;
    contactName: string;
    contactPhone: string;
    slotId: string;
    slotDate: string;
    slotStartTime: string;
    slotEndTime: string;
    collectorId?: string;
    storeId?: string;
    estimatedPriceMin: number;
    estimatedPriceMax: number;
    remark?: string;
    createdAt: string;
    updatedAt: string;
}
export interface AppointmentItem {
    quoteId: string;
    categoryId: string;
    categoryName: string;
    attributes: Record<string, any>;
    estimatedPriceMin: number;
    estimatedPriceMax: number;
    quantity: number;
}
export interface Address {
    province: string;
    city: string;
    district: string;
    detail: string;
    longitude?: number;
    latitude?: number;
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
export type OrderStatus = 'pending_pickup' | 'picking_up' | 'on_site_inspection' | 'price_confirmed' | 'settling' | 'completed' | 'cancelled';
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
    condition?: 'excellent' | 'good' | 'fair' | 'poor';
    inspectionNotes?: string;
}
export type SettlementMethod = 'cash' | 'transfer' | 'points' | 'mixed';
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
export type FlowDestination = 'refurbish' | 'resell' | 'dismantle' | 'eco_dispose';
export interface RecycleFlow {
    id: string;
    orderId: string;
    orderItemId: string;
    categoryId: string;
    destination: FlowDestination;
    destinationName: string;
    handler: string;
    weight?: number;
    carbonReduction?: number;
    remark?: string;
    createdAt: string;
}
export interface CarbonReductionStats {
    totalWeight: number;
    totalCarbonReduction: number;
    byCategory: Array<{
        categoryId: string;
        categoryName: string;
        weight: number;
        carbonReduction: number;
    }>;
    byDestination: Array<{
        destination: FlowDestination;
        count: number;
        carbonReduction: number;
    }>;
}
export interface PointsAccount {
    userId: string;
    balance: number;
    totalEarned: number;
    totalSpent: number;
    level: number;
    levelName: string;
}
export interface PointsTransaction {
    id: string;
    userId: string;
    type: 'earn' | 'spend' | 'refund';
    amount: number;
    balanceAfter: number;
    source: 'recycle' | 'exchange' | 'donate' | 'activity' | 'refund';
    orderId?: string;
    description: string;
    createdAt: string;
}
export interface ExchangeProduct {
    id: string;
    name: string;
    description: string;
    image?: string;
    pointsCost: number;
    stock: number;
    category: 'coupon' | 'physical' | 'virtual' | 'donation';
    partner?: string;
    sort: number;
    enabled: boolean;
}
export interface DonationProject {
    id: string;
    name: string;
    description: string;
    image?: string;
    targetPoints: number;
    currentPoints: number;
    organizer: string;
    status: 'ongoing' | 'completed';
    sort: number;
}
export interface RecycleStats {
    totalOrders: number;
    totalWeight: number;
    totalAmount: number;
    totalCarbonReduction: number;
    totalUsers: number;
    period: 'day' | 'week' | 'month' | 'year';
    startDate: string;
    endDate: string;
}
export interface CategoryStats {
    categoryId: string;
    categoryName: string;
    orderCount: number;
    weight: number;
    amount: number;
    percentage: number;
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
export interface RetentionStats {
    newUsers: number;
    repeatUsers: number;
    repeatRate: number;
    avgOrderCount: number;
    period: string;
}
export interface ApiResponse<T = any> {
    code: number;
    message: string;
    data?: T;
    timestamp: number;
}
export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}
export interface PaginationParams {
    page?: number;
    pageSize?: number;
}
export interface IdNamePair {
    id: string;
    name: string;
}
export type SortOrder = 'asc' | 'desc';
