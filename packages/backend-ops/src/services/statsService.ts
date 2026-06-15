import {
  dailyStats,
  categoryDailyStats,
  collectorDailyStats,
  userStats,
  categories,
  collectors,
} from '../data/mockData';
import type {
  RecycleStats,
  CategoryStats,
  CollectorPerformance,
  RetentionStats,
} from '@recycle/api-contracts';

export type Period = 'day' | 'week' | 'month' | 'year';

export interface OverviewStats {
  totalOrders: number;
  totalWeight: number;
  totalAmount: number;
  totalCarbonReduction: number;
  totalUsers: number;
  todayOrders: number;
  todayWeight: number;
  todayAmount: number;
  growthRate: {
    orders: number;
    weight: number;
    amount: number;
    users: number;
  };
}

export interface TrendDataPoint {
  date: string;
  orderCount: number;
  totalWeight: number;
  totalAmount: number;
  totalCarbonReduction: number;
  newUsers: number;
}

function sumDailyStats(days: typeof dailyStats) {
  return days.reduce(
    (acc, day) => ({
      orderCount: acc.orderCount + day.orderCount,
      totalWeight: acc.totalWeight + day.totalWeight,
      totalAmount: acc.totalAmount + day.totalAmount,
      totalCarbonReduction: acc.totalCarbonReduction + day.totalCarbonReduction,
      newUsers: acc.newUsers + day.newUsers,
    }),
    { orderCount: 0, totalWeight: 0, totalAmount: 0, totalCarbonReduction: 0, newUsers: 0 }
  );
}

function getDateRange(period: Period) {
  const today = new Date();
  const startDate = new Date(today);

  switch (period) {
    case 'day':
      break;
    case 'week':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case 'month':
      startDate.setDate(startDate.getDate() - 30);
      break;
    case 'year':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
  }

  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: today.toISOString().split('T')[0],
  };
}

function filterByDateRange<T extends { date: string }>(data: T[], startDate: string, endDate: string): T[] {
  return data.filter((item) => item.date >= startDate && item.date <= endDate);
}

function aggregateByPeriod(days: typeof dailyStats, period: Period): TrendDataPoint[] {
  if (period === 'day') {
    return days.slice(-7).map((d) => ({
      date: d.date,
      orderCount: d.orderCount,
      totalWeight: d.totalWeight,
      totalAmount: d.totalAmount,
      totalCarbonReduction: d.totalCarbonReduction,
      newUsers: d.newUsers,
    }));
  }

  if (period === 'week') {
    const result: TrendDataPoint[] = [];
    const weeks: { [key: string]: typeof dailyStats } = {};

    for (const day of days) {
      const date = new Date(day.date);
      const weekStart = new Date(date);
      const dayOfWeek = date.getDay();
      weekStart.setDate(weekStart.getDate() - dayOfWeek);
      const weekKey = weekStart.toISOString().split('T')[0];

      if (!weeks[weekKey]) {
        weeks[weekKey] = [];
      }
      weeks[weekKey].push(day);
    }

    for (const [weekStart, weekDays] of Object.entries(weeks)) {
      const summed = sumDailyStats(weekDays);
      result.push({
        date: weekStart,
        orderCount: summed.orderCount,
        totalWeight: parseFloat(summed.totalWeight.toFixed(2)),
        totalAmount: parseFloat(summed.totalAmount.toFixed(2)),
        totalCarbonReduction: parseFloat(summed.totalCarbonReduction.toFixed(2)),
        newUsers: summed.newUsers,
      });
    }

    return result.slice(-8);
  }

  if (period === 'month') {
    const result: TrendDataPoint[] = [];
    const months: { [key: string]: typeof dailyStats } = {};

    for (const day of days) {
      const monthKey = day.date.substring(0, 7);
      if (!months[monthKey]) {
        months[monthKey] = [];
      }
      months[monthKey].push(day);
    }

    for (const [month, monthDays] of Object.entries(months)) {
      const summed = sumDailyStats(monthDays);
      result.push({
        date: month + '-01',
        orderCount: summed.orderCount,
        totalWeight: parseFloat(summed.totalWeight.toFixed(2)),
        totalAmount: parseFloat(summed.totalAmount.toFixed(2)),
        totalCarbonReduction: parseFloat(summed.totalCarbonReduction.toFixed(2)),
        newUsers: summed.newUsers,
      });
    }

    return result.slice(-12);
  }

  return days.slice(-30).map((d) => ({
    date: d.date,
    orderCount: d.orderCount,
    totalWeight: d.totalWeight,
    totalAmount: d.totalAmount,
    totalCarbonReduction: d.totalCarbonReduction,
    newUsers: d.newUsers,
  }));
}

export function getOverviewStats(): OverviewStats {
  const total = sumDailyStats(dailyStats);
  const today = dailyStats[dailyStats.length - 1];
  const yesterday = dailyStats[dailyStats.length - 2];

  const growthRate = {
    orders: parseFloat((((today.orderCount - yesterday.orderCount) / yesterday.orderCount) * 100).toFixed(1)),
    weight: parseFloat((((today.totalWeight - yesterday.totalWeight) / yesterday.totalWeight) * 100).toFixed(1)),
    amount: parseFloat((((today.totalAmount - yesterday.totalAmount) / yesterday.totalAmount) * 100).toFixed(1)),
    users: parseFloat((((today.newUsers - yesterday.newUsers) / yesterday.newUsers) * 100).toFixed(1)),
  };

  return {
    totalOrders: total.orderCount,
    totalWeight: parseFloat(total.totalWeight.toFixed(2)),
    totalAmount: parseFloat(total.totalAmount.toFixed(2)),
    totalCarbonReduction: parseFloat(total.totalCarbonReduction.toFixed(2)),
    totalUsers: userStats.totalUsers,
    todayOrders: today.orderCount,
    todayWeight: today.totalWeight,
    todayAmount: today.totalAmount,
    growthRate,
  };
}

export function getCategoryStats(): CategoryStats[] {
  const result: CategoryStats[] = [];
  const total = sumDailyStats(dailyStats);

  for (const cat of categories) {
    const catStats = categoryDailyStats.filter((c) => c.categoryId === cat.id);
    const summed = catStats.reduce(
      (acc, c) => ({
        orderCount: acc.orderCount + c.orderCount,
        weight: acc.weight + c.weight,
        amount: acc.amount + c.amount,
      }),
      { orderCount: 0, weight: 0, amount: 0 }
    );

    result.push({
      categoryId: cat.id,
      categoryName: cat.name,
      orderCount: summed.orderCount,
      weight: parseFloat(summed.weight.toFixed(2)),
      amount: parseFloat(summed.amount.toFixed(2)),
      percentage: parseFloat(((summed.amount / total.totalAmount) * 100).toFixed(1)),
    });
  }

  return result.sort((a, b) => b.amount - a.amount);
}

export function getCollectorPerformance(): CollectorPerformance[] {
  const result: CollectorPerformance[] = [];

  for (const collector of collectors) {
    const collectorStats = collectorDailyStats.filter((c) => c.collectorId === collector.id);
    const summed = collectorStats.reduce(
      (acc, c) => ({
        orderCount: acc.orderCount + c.orderCount,
        completedOrders: acc.completedOrders + c.completedOrders,
        totalAmount: acc.totalAmount + c.totalAmount,
        totalWeight: acc.totalWeight + c.totalWeight,
        avgRatingSum: acc.avgRatingSum + c.avgRating * c.orderCount,
        onTimeOrders: acc.onTimeOrders + c.onTimeOrders,
        priceAdjustedOrders: acc.priceAdjustedOrders + c.priceAdjustedOrders,
      }),
      {
        orderCount: 0,
        completedOrders: 0,
        totalAmount: 0,
        totalWeight: 0,
        avgRatingSum: 0,
        onTimeOrders: 0,
        priceAdjustedOrders: 0,
      }
    );

    result.push({
      collectorId: collector.id,
      collectorName: collector.name,
      orderCount: summed.orderCount,
      completedOrders: summed.completedOrders,
      totalAmount: parseFloat(summed.totalAmount.toFixed(2)),
      totalWeight: parseFloat(summed.totalWeight.toFixed(2)),
      avgRating: parseFloat((summed.avgRatingSum / summed.orderCount).toFixed(1)),
      onTimeRate: parseFloat(((summed.onTimeOrders / summed.orderCount) * 100).toFixed(1)),
      priceAdjustmentRate: parseFloat(((summed.priceAdjustedOrders / summed.orderCount) * 100).toFixed(1)),
      period: '30天',
    });
  }

  return result.sort((a, b) => b.orderCount - a.orderCount);
}

export function getCollectorDetail(id: string): CollectorPerformance | null {
  const collector = collectors.find((c) => c.id === id);
  if (!collector) return null;

  const performances = getCollectorPerformance();
  return performances.find((p) => p.collectorId === id) || null;
}

export function getRetentionStats(): RetentionStats {
  return {
    newUsers: userStats.newUsers,
    repeatUsers: userStats.repeatUsers,
    repeatRate: parseFloat((userStats.repeatRate * 100).toFixed(1)),
    avgOrderCount: userStats.avgOrderCount,
    period: '30天',
  };
}

export function getTrendData(period: Period): {
  period: Period;
  startDate: string;
  endDate: string;
  data: TrendDataPoint[];
} {
  const { startDate, endDate } = getDateRange(period);
  const data = aggregateByPeriod(dailyStats, period);

  return {
    period,
    startDate,
    endDate,
    data,
  };
}

export function getUserStats() {
  return {
    totalUsers: userStats.totalUsers,
    newUsers: userStats.newUsers,
    activeUsers: dailyStats[dailyStats.length - 1].activeUsers,
    repeatUsers: userStats.repeatUsers,
    repeatRate: parseFloat((userStats.repeatRate * 100).toFixed(1)),
    avgOrderCount: userStats.avgOrderCount,
    growth: {
      newUsers: 12.5,
      activeUsers: 8.3,
    },
  };
}
