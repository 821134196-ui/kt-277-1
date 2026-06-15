import { ExchangeProduct } from '@recycle/api-contracts';
import { store } from '../data/store';
import { spendPoints } from './pointsService';

export function getProducts(
  category?: string,
  page: number = 1,
  pageSize: number = 20,
): { items: ExchangeProduct[]; total: number } {
  let products = store.products.filter(p => p.enabled);

  if (category) {
    products = products.filter(p => p.category === category);
  }

  products.sort((a, b) => a.sort - b.sort);

  const total = products.length;
  const start = (page - 1) * pageSize;
  const items = products.slice(start, start + pageSize);

  return { items, total };
}

export function getProductById(productId: string): ExchangeProduct | null {
  return store.products.find(p => p.id === productId) || null;
}

export function exchangeProduct(
  userId: string,
  productId: string,
): { success: boolean; message: string; orderId?: string } {
  const product = getProductById(productId);

  if (!product) {
    return { success: false, message: '商品不存在' };
  }

  if (!product.enabled) {
    return { success: false, message: '商品已下架' };
  }

  if (product.stock <= 0) {
    return { success: false, message: '商品库存不足' };
  }

  const result = spendPoints(
    userId,
    product.pointsCost,
    'exchange',
    `兑换商品：${product.name}`,
  );

  if (!result.success || !result.transaction) {
    return { success: false, message: result.message };
  }

  product.stock -= 1;

  return {
    success: true,
    message: '兑换成功',
    orderId: result.transaction.id,
  };
}
