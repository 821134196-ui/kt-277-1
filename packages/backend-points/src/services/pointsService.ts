import { PointsAccount, PointsTransaction } from '@recycle/api-contracts';
import { store } from '../data/store';
import { v4 as uuidv4 } from 'uuid';

const LEVEL_NAMES = ['青铜会员', '白银会员', '黄金会员', '铂金会员', '钻石会员'];

function getLevel(totalEarned: number): number {
  if (totalEarned >= 50000) return 5;
  if (totalEarned >= 20000) return 4;
  if (totalEarned >= 5000) return 3;
  if (totalEarned >= 1000) return 2;
  return 1;
}

function getLevelName(level: number): string {
  return LEVEL_NAMES[level - 1] || LEVEL_NAMES[0];
}

function getOrCreateAccount(userId: string): PointsAccount {
  let account = store.accounts.find(a => a.userId === userId);
  if (!account) {
    account = {
      userId,
      balance: 0,
      totalEarned: 0,
      totalSpent: 0,
      level: 1,
      levelName: LEVEL_NAMES[0],
    };
    store.accounts.push(account);
  }
  return account;
}

export function getAccount(userId: string): PointsAccount | null {
  return store.accounts.find(a => a.userId === userId) || null;
}

export function getTransactions(
  userId: string,
  page: number = 1,
  pageSize: number = 20,
): { items: PointsTransaction[]; total: number } {
  const userTransactions = store.transactions
    .filter(t => t.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total = userTransactions.length;
  const start = (page - 1) * pageSize;
  const items = userTransactions.slice(start, start + pageSize);

  return { items, total };
}

export function earnPoints(
  userId: string,
  amount: number,
  source: 'recycle' | 'exchange' | 'donate' | 'activity' | 'refund',
  description: string,
  orderId?: string,
): { account: PointsAccount; transaction: PointsTransaction } {
  const account = getOrCreateAccount(userId);

  account.totalEarned += amount;
  account.balance += amount;
  account.level = getLevel(account.totalEarned);
  account.levelName = getLevelName(account.level);

  const transaction: PointsTransaction = {
    id: uuidv4(),
    userId,
    type: 'earn',
    amount,
    balanceAfter: account.balance,
    source,
    orderId,
    description,
    createdAt: new Date().toISOString(),
  };

  store.transactions.unshift(transaction);

  return { account, transaction };
}

export function spendPoints(
  userId: string,
  amount: number,
  source: 'recycle' | 'exchange' | 'donate' | 'activity' | 'refund',
  description: string,
  orderId?: string,
): { success: boolean; message: string; account?: PointsAccount; transaction?: PointsTransaction } {
  const account = store.accounts.find(a => a.userId === userId);

  if (!account) {
    return { success: false, message: '账户不存在' };
  }

  if (account.balance < amount) {
    return { success: false, message: '积分余额不足' };
  }

  account.totalSpent += amount;
  account.balance -= amount;

  const transaction: PointsTransaction = {
    id: uuidv4(),
    userId,
    type: 'spend',
    amount,
    balanceAfter: account.balance,
    source,
    orderId,
    description,
    createdAt: new Date().toISOString(),
  };

  store.transactions.unshift(transaction);

  return { success: true, message: '消费成功', account, transaction };
}

export function refundPoints(
  userId: string,
  amount: number,
  description: string,
  orderId?: string,
): { success: boolean; message: string; account?: PointsAccount; transaction?: PointsTransaction } {
  const account = store.accounts.find(a => a.userId === userId);

  if (!account) {
    return { success: false, message: '账户不存在' };
  }

  account.totalSpent = Math.max(0, account.totalSpent - amount);
  account.balance += amount;

  const transaction: PointsTransaction = {
    id: uuidv4(),
    userId,
    type: 'refund',
    amount,
    balanceAfter: account.balance,
    source: 'refund',
    orderId,
    description,
    createdAt: new Date().toISOString(),
  };

  store.transactions.unshift(transaction);

  return { success: true, message: '退还成功', account, transaction };
}
