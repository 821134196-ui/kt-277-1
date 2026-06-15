import type { OrderStatus, ItemCondition, SettlementMethod, FunctionalStatus } from '@/types';

export const orderStatusMap: Record<OrderStatus, string> = {
  pending_pickup: '待接单',
  picking_up: '上门中',
  on_site_inspection: '现场核验',
  price_confirmed: '价格已确认',
  settling: '结算中',
  completed: '已完成',
  cancelled: '已取消',
};

export const orderStatusColorMap: Record<OrderStatus, string> = {
  pending_pickup: 'orange',
  picking_up: 'blue',
  on_site_inspection: 'cyan',
  price_confirmed: 'geekblue',
  settling: 'purple',
  completed: 'green',
  cancelled: 'default',
};

export const itemConditionMap: Record<ItemCondition, string> = {
  excellent: '全新',
  good: '良好',
  fair: '一般',
  poor: '较差',
};

export const functionalStatusMap: Record<FunctionalStatus, string> = {
  working: '功能正常',
  partially_working: '部分功能异常',
  not_working: '无法正常使用',
};

export const settlementMethodMap: Record<SettlementMethod, string> = {
  cash: '现金',
  transfer: '转账',
  points: '积分',
  mixed: '混合支付',
};

export function formatPrice(price: number): string {
  return `¥${price.toFixed(2)}`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function formatDateOnly(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatAddress(address?: { province: string; city: string; district: string; detail: string }): string {
  if (!address) return '';
  return `${address.province}${address.city}${address.district}${address.detail}`;
}

export function getOrderSteps(status: OrderStatus): number {
  const stepMap: Record<OrderStatus, number> = {
    pending_pickup: 0,
    picking_up: 1,
    on_site_inspection: 2,
    price_confirmed: 3,
    settling: 4,
    completed: 5,
    cancelled: 0,
  };
  return stepMap[status];
}

export const COLLECTOR_ID = 'collector-001';
