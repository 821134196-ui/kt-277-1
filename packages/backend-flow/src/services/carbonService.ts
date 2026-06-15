import { FlowDestination } from '@recycle/api-contracts';
import { store } from '../data/store';

const CARBON_FACTORS: Record<FlowDestination, number> = {
  refurbish: 2.5,
  resell: 2.0,
  dismantle: 1.5,
  eco_dispose: 1.0,
};

const DESTINATION_NAMES: Record<FlowDestination, string> = {
  refurbish: '翻新',
  resell: '转售',
  dismantle: '拆解',
  eco_dispose: '环保处理',
};

export function getDestinationName(destination: FlowDestination): string {
  return DESTINATION_NAMES[destination] ?? destination;
}

export function calculateCarbonReduction(weight: number, destination: FlowDestination): number {
  const factor = CARBON_FACTORS[destination] ?? 0;
  return Number((weight * factor).toFixed(2));
}

export interface CarbonStats {
  totalWeight: number;
  totalCarbonReduction: number;
  flowCount: number;
}

export interface CategoryCarbonStats {
  categoryId: string;
  weight: number;
  carbonReduction: number;
  count: number;
}

export interface DestinationCarbonStats {
  destination: FlowDestination;
  destinationName: string;
  count: number;
  weight: number;
  carbonReduction: number;
}

export function getTotalCarbonStats(startDate?: string, endDate?: string): CarbonStats {
  let flows = store.flows;

  if (startDate) {
    flows = flows.filter((f) => f.createdAt >= startDate);
  }
  if (endDate) {
    flows = flows.filter((f) => f.createdAt <= endDate);
  }

  const totalWeight = flows.reduce((sum, f) => sum + (f.weight ?? 0), 0);
  const totalCarbonReduction = flows.reduce((sum, f) => sum + (f.carbonReduction ?? 0), 0);

  return {
    totalWeight: Number(totalWeight.toFixed(2)),
    totalCarbonReduction: Number(totalCarbonReduction.toFixed(2)),
    flowCount: flows.length,
  };
}

export function getCarbonStatsByCategory(startDate?: string, endDate?: string): CategoryCarbonStats[] {
  let flows = store.flows;

  if (startDate) {
    flows = flows.filter((f) => f.createdAt >= startDate);
  }
  if (endDate) {
    flows = flows.filter((f) => f.createdAt <= endDate);
  }

  const categoryMap = new Map<string, CategoryCarbonStats>();

  for (const flow of flows) {
    const existing = categoryMap.get(flow.categoryId);
    if (existing) {
      existing.weight += flow.weight ?? 0;
      existing.carbonReduction += flow.carbonReduction ?? 0;
      existing.count += 1;
    } else {
      categoryMap.set(flow.categoryId, {
        categoryId: flow.categoryId,
        weight: flow.weight ?? 0,
        carbonReduction: flow.carbonReduction ?? 0,
        count: 1,
      });
    }
  }

  return Array.from(categoryMap.values()).map((item) => ({
    ...item,
    weight: Number(item.weight.toFixed(2)),
    carbonReduction: Number(item.carbonReduction.toFixed(2)),
  }));
}

export function getCarbonStatsByDestination(startDate?: string, endDate?: string): DestinationCarbonStats[] {
  let flows = store.flows;

  if (startDate) {
    flows = flows.filter((f) => f.createdAt >= startDate);
  }
  if (endDate) {
    flows = flows.filter((f) => f.createdAt <= endDate);
  }

  const destinationMap = new Map<FlowDestination, DestinationCarbonStats>();

  for (const flow of flows) {
    const existing = destinationMap.get(flow.destination);
    if (existing) {
      existing.weight += flow.weight ?? 0;
      existing.carbonReduction += flow.carbonReduction ?? 0;
      existing.count += 1;
    } else {
      destinationMap.set(flow.destination, {
        destination: flow.destination,
        destinationName: getDestinationName(flow.destination),
        count: 1,
        weight: flow.weight ?? 0,
        carbonReduction: flow.carbonReduction ?? 0,
      });
    }
  }

  return Array.from(destinationMap.values()).map((item) => ({
    ...item,
    weight: Number(item.weight.toFixed(2)),
    carbonReduction: Number(item.carbonReduction.toFixed(2)),
  }));
}
