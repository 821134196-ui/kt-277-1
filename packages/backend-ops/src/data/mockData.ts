import type { CategoryStats, CollectorPerformance, RetentionStats, RecycleStats } from '@recycle/api-contracts';

export interface DailyStats {
  date: string;
  orderCount: number;
  totalWeight: number;
  totalAmount: number;
  totalCarbonReduction: number;
  newUsers: number;
  activeUsers: number;
}

export interface CategoryDailyStats {
  date: string;
  categoryId: string;
  categoryName: string;
  orderCount: number;
  weight: number;
  amount: number;
}

export interface CollectorDailyStats {
  date: string;
  collectorId: string;
  collectorName: string;
  orderCount: number;
  completedOrders: number;
  totalAmount: number;
  totalWeight: number;
  avgRating: number;
  onTimeOrders: number;
  priceAdjustedOrders: number;
}

export interface UserStats {
  totalUsers: number;
  newUsers: number;
  repeatUsers: number;
  repeatRate: number;
  avgOrderCount: number;
}

const CATEGORIES = [
  { id: 'cat-digital', name: '数码产品', weightRatio: 0.35, amountRatio: 0.45 },
  { id: 'cat-appliance', name: '家用电器', weightRatio: 0.30, amountRatio: 0.30 },
  { id: 'cat-clothing', name: '衣物服饰', weightRatio: 0.20, amountRatio: 0.15 },
  { id: 'cat-book', name: '图书文具', weightRatio: 0.15, amountRatio: 0.10 },
];

const COLLECTORS = [
  { id: 'col-001', name: '张师傅' },
  { id: 'col-002', name: '李师傅' },
  { id: 'col-003', name: '王师傅' },
  { id: 'col-004', name: '赵师傅' },
  { id: 'col-005', name: '刘师傅' },
];

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function generateDailyStats(days: number): DailyStats[] {
  const stats: DailyStats[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    const growthFactor = 1 + (days - i) / days * 0.5;
    const baseOrders = Math.floor(randomInRange(30, 50) * growthFactor);
    const baseWeight = baseOrders * randomInRange(2.5, 4.0);
    const baseAmount = baseOrders * randomInRange(80, 150);
    const baseCarbon = baseWeight * randomInRange(0.8, 1.2);
    const newUsers = Math.floor(randomInRange(8, 20) * growthFactor);
    const activeUsers = Math.floor(baseOrders * randomInRange(1.2, 1.8));

    stats.push({
      date: formatDate(date),
      orderCount: baseOrders,
      totalWeight: parseFloat(baseWeight.toFixed(2)),
      totalAmount: parseFloat(baseAmount.toFixed(2)),
      totalCarbonReduction: parseFloat(baseCarbon.toFixed(2)),
      newUsers,
      activeUsers,
    });
  }

  return stats;
}

function generateCategoryDailyStats(dailyStats: DailyStats[]): CategoryDailyStats[] {
  const result: CategoryDailyStats[] = [];

  for (const day of dailyStats) {
    for (const cat of CATEGORIES) {
      const variance = randomInRange(0.8, 1.2);
      result.push({
        date: day.date,
        categoryId: cat.id,
        categoryName: cat.name,
        orderCount: Math.floor(day.orderCount * cat.weightRatio * variance),
        weight: parseFloat((day.totalWeight * cat.weightRatio * variance).toFixed(2)),
        amount: parseFloat((day.totalAmount * cat.amountRatio * variance).toFixed(2)),
      });
    }
  }

  return result;
}

function generateCollectorDailyStats(dailyStats: DailyStats[]): CollectorDailyStats[] {
  const result: CollectorDailyStats[] = [];

  for (const day of dailyStats) {
    let remainingOrders = day.orderCount;
    let remainingWeight = day.totalWeight;
    let remainingAmount = day.totalAmount;

    for (let i = 0; i < COLLECTORS.length; i++) {
      const collector = COLLECTORS[i];
      const isLast = i === COLLECTORS.length - 1;

      let orderShare: number;
      let weightShare: number;
      let amountShare: number;

      if (isLast) {
        orderShare = remainingOrders;
        weightShare = remainingWeight;
        amountShare = remainingAmount;
      } else {
        const shareRatio = randomInRange(0.15, 0.25);
        orderShare = Math.floor(day.orderCount * shareRatio);
        weightShare = day.totalWeight * shareRatio;
        amountShare = day.totalAmount * shareRatio;
      }

      remainingOrders -= orderShare;
      remainingWeight -= weightShare;
      remainingAmount -= amountShare;

      const completionRate = randomInRange(0.85, 0.98);
      const onTimeRate = randomInRange(0.80, 0.95);
      const adjustmentRate = randomInRange(0.10, 0.25);

      result.push({
        date: day.date,
        collectorId: collector.id,
        collectorName: collector.name,
        orderCount: orderShare,
        completedOrders: Math.floor(orderShare * completionRate),
        totalAmount: parseFloat(amountShare.toFixed(2)),
        totalWeight: parseFloat(weightShare.toFixed(2)),
        avgRating: parseFloat(randomInRange(4.2, 4.9).toFixed(1)),
        onTimeOrders: Math.floor(orderShare * onTimeRate),
        priceAdjustedOrders: Math.floor(orderShare * adjustmentRate),
      });
    }
  }

  return result;
}

function generateUserStats(dailyStats: DailyStats[]): UserStats {
  const totalNewUsers = dailyStats.reduce((sum, day) => sum + day.newUsers, 0);
  const totalOrders = dailyStats.reduce((sum, day) => sum + day.orderCount, 0);

  const repeatRate = 0.35;
  const repeatUsers = Math.floor(totalNewUsers * repeatRate);
  const avgOrderCount = parseFloat((totalOrders / totalNewUsers).toFixed(2));

  return {
    totalUsers: totalNewUsers,
    newUsers: totalNewUsers,
    repeatUsers,
    repeatRate: parseFloat(repeatRate.toFixed(4)),
    avgOrderCount,
  };
}

const DAYS = 30;

export const dailyStats = generateDailyStats(DAYS);
export const categoryDailyStats = generateCategoryDailyStats(dailyStats);
export const collectorDailyStats = generateCollectorDailyStats(dailyStats);
export const userStats = generateUserStats(dailyStats);
export const categories = CATEGORIES;
export const collectors = COLLECTORS;
