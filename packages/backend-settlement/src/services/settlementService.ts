import { v4 as uuidv4 } from 'uuid';
import { settlementStore, type CreateSettlementParams, type SettlementDetail } from '../data/settlementStore';
import { verifyPriceHash, fetchOrderPriceInfo } from './priceVerificationService';
import { calculateCashbackPoints, validatePointsUsage } from './pointsService';
import type { SettlementMethod } from '@recycle/api-contracts';

export interface CreateSettlementRequest {
  orderId: string;
  method: SettlementMethod;
  pointsUsed?: number;
  transferAccount?: string;
  userId?: string;
}

export interface SettlementResult {
  success: boolean;
  settlement?: SettlementDetail;
  error?: string;
  priceVerified?: boolean;
}

export async function createSettlement(
  req: CreateSettlementRequest
): Promise<SettlementResult> {
  const orderInfo = await fetchOrderPriceInfo(req.orderId);
  
  const priceVerification = verifyPriceHash(
    req.orderId,
    orderInfo.finalPrice,
    orderInfo.signedAt,
    orderInfo.priceHash
  );

  if (!priceVerification.valid) {
    return {
      success: false,
      error: 'Price verification failed: order price may have been tampered with',
      priceVerified: false,
    };
  }

  const existingSettlement = settlementStore.findByOrderId(req.orderId);
  if (existingSettlement && existingSettlement.status !== 'failed') {
    return {
      success: false,
      error: 'Settlement already exists for this order',
    };
  }

  const userId = req.userId || 'user-' + req.orderId;
  const orderNo = 'ORD-' + req.orderId;

  if (req.method === 'mixed' && req.pointsUsed) {
    const userPoints = 10000;
    const validation = validatePointsUsage(userPoints, req.pointsUsed, orderInfo.finalPrice);
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error,
      };
    }
  }

  const params: CreateSettlementParams = {
    orderId: req.orderId,
    orderNo,
    userId,
    totalAmount: orderInfo.finalPrice,
    method: req.method,
    pointsUsed: req.pointsUsed || 0,
    transferAccount: req.transferAccount,
    priceHash: orderInfo.priceHash,
  };

  const settlement = settlementStore.create(params);
  settlementStore.setPriceVerification(settlement.id, true);

  settlement.status = 'processing';

  return {
    success: true,
    settlement,
    priceVerified: true,
  };
}

export function getSettlementById(id: string): SettlementDetail | undefined {
  return settlementStore.findById(id);
}

export function getSettlements(filters?: {
  userId?: string;
  status?: string;
}): SettlementDetail[] {
  return settlementStore.findAll(filters);
}

export function completeSettlement(
  id: string,
  transactionId?: string
): SettlementResult {
  const settlement = settlementStore.findById(id);
  
  if (!settlement) {
    return {
      success: false,
      error: 'Settlement not found',
    };
  }

  if (settlement.status === 'completed') {
    return {
      success: false,
      error: 'Settlement already completed',
    };
  }

  if (!settlement.priceVerified) {
    return {
      success: false,
      error: 'Cannot complete settlement: price not verified',
    };
  }

  const completed = settlementStore.complete(id, transactionId || uuidv4());

  return {
    success: true,
    settlement: completed,
  };
}

export function failSettlement(id: string, error: string): SettlementResult {
  const settlement = settlementStore.fail(id, error);
  
  if (!settlement) {
    return {
      success: false,
      error: 'Settlement not found',
    };
  }

  return {
    success: true,
    settlement,
  };
}

export function generateSettlementVoucher(settlement: SettlementDetail): object {
  return {
    voucherId: 'VOUCHER-' + settlement.id,
    settlementId: settlement.id,
    orderId: settlement.orderId,
    orderNo: settlement.orderNo,
    totalAmount: settlement.totalAmount,
    method: settlement.method,
    cashAmount: settlement.cashAmount,
    transferAmount: settlement.transferAmount,
    pointsAmount: settlement.pointsAmount,
    pointsUsed: settlement.pointsUsed,
    pointsEarned: settlement.pointsEarned,
    priceVerified: settlement.priceVerified,
    status: settlement.status,
    transactionId: settlement.transactionId,
    createdAt: settlement.createdAt,
    completedAt: settlement.completedAt,
  };
}
