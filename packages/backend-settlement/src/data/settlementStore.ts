import { v4 as uuidv4 } from 'uuid';
import type { Settlement, SettlementMethod } from '@recycle/api-contracts';

export interface SettlementDetail extends Settlement {
  priceVerified: boolean;
  priceHash?: string;
  priceVerificationError?: string;
  pointsUsed: number;
  cashbackPoints: number;
}

export interface CreateSettlementParams {
  orderId: string;
  orderNo: string;
  userId: string;
  totalAmount: number;
  method: SettlementMethod;
  pointsUsed?: number;
  transferAccount?: string;
  priceHash?: string;
}

const settlements: Map<string, SettlementDetail> = new Map();

export const settlementStore = {
  create(params: CreateSettlementParams): SettlementDetail {
    const now = new Date().toISOString();
    const settlement: SettlementDetail = {
      id: uuidv4(),
      orderId: params.orderId,
      orderNo: params.orderNo,
      userId: params.userId,
      totalAmount: params.totalAmount,
      cashAmount: 0,
      transferAmount: 0,
      pointsAmount: 0,
      pointsEarned: 0,
      method: params.method,
      transferAccount: params.transferAccount,
      status: 'pending',
      invoiceRequested: false,
      createdAt: now,
      priceVerified: false,
      priceHash: params.priceHash,
      pointsUsed: params.pointsUsed || 0,
      cashbackPoints: 0,
    };

    this.calculateAmounts(settlement, params.method, params.pointsUsed || 0);
    settlements.set(settlement.id, settlement);
    return settlement;
  },

  calculateAmounts(
    settlement: SettlementDetail,
    method: SettlementMethod,
    pointsUsed: number
  ): void {
    const total = settlement.totalAmount;
    settlement.pointsUsed = pointsUsed;

    switch (method) {
      case 'cash':
        settlement.cashAmount = total;
        settlement.transferAmount = 0;
        settlement.pointsAmount = 0;
        break;
      case 'transfer':
        settlement.cashAmount = 0;
        settlement.transferAmount = total;
        settlement.pointsAmount = 0;
        break;
      case 'points':
        settlement.cashAmount = 0;
        settlement.transferAmount = 0;
        settlement.pointsAmount = total;
        settlement.pointsUsed = Math.ceil(total * 100);
        break;
      case 'mixed':
        const pointsDeduction = pointsUsed / 100;
        const remaining = Math.max(0, total - pointsDeduction);
        settlement.pointsAmount = pointsDeduction;
        settlement.cashAmount = remaining;
        settlement.transferAmount = 0;
        break;
    }
  },

  findById(id: string): SettlementDetail | undefined {
    return settlements.get(id);
  },

  findByOrderId(orderId: string): SettlementDetail | undefined {
    for (const settlement of settlements.values()) {
      if (settlement.orderId === orderId) {
        return settlement;
      }
    }
    return undefined;
  },

  findByUserId(userId: string): SettlementDetail[] {
    const result: SettlementDetail[] = [];
    for (const settlement of settlements.values()) {
      if (settlement.userId === userId) {
        result.push(settlement);
      }
    }
    return result.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  findAll(filters?: {
    userId?: string;
    status?: string;
  }): SettlementDetail[] {
    let result = Array.from(settlements.values());
    
    if (filters?.userId) {
      result = result.filter(s => s.userId === filters.userId);
    }
    if (filters?.status) {
      result = result.filter(s => s.status === filters.status);
    }
    
    return result.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  update(id: string, updates: Partial<SettlementDetail>): SettlementDetail | undefined {
    const settlement = settlements.get(id);
    if (!settlement) return undefined;
    
    Object.assign(settlement, updates);
    return settlement;
  },

  setPriceVerification(
    id: string,
    verified: boolean,
    error?: string
  ): SettlementDetail | undefined {
    const settlement = settlements.get(id);
    if (!settlement) return undefined;
    
    settlement.priceVerified = verified;
    if (error) {
      settlement.priceVerificationError = error;
    }
    return settlement;
  },

  complete(id: string, transactionId?: string): SettlementDetail | undefined {
    const settlement = settlements.get(id);
    if (!settlement) return undefined;
    
    settlement.status = 'completed';
    settlement.completedAt = new Date().toISOString();
    if (transactionId) {
      settlement.transactionId = transactionId;
    }
    
    const cashPayableAmount = settlement.cashAmount + settlement.transferAmount;
    settlement.cashbackPoints = Math.floor(cashPayableAmount);
    settlement.pointsEarned = settlement.cashbackPoints;
    
    return settlement;
  },

  fail(id: string, error?: string): SettlementDetail | undefined {
    const settlement = settlements.get(id);
    if (!settlement) return undefined;
    
    settlement.status = 'failed';
    if (error) {
      settlement.priceVerificationError = error;
    }
    return settlement;
  },
};
