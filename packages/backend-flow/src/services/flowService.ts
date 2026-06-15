import { v4 as uuidv4 } from 'uuid';
import { RecycleFlow, FlowDestination } from '@recycle/api-contracts';
import { store } from '../data/store';
import { calculateCarbonReduction, getDestinationName } from './carbonService';

export interface CreateFlowRequest {
  orderId: string;
  orderItemId: string;
  categoryId: string;
  categoryName?: string;
  destination: FlowDestination;
  handler: string;
  weight?: number;
  remark?: string;
}

export interface FlowQueryParams {
  orderId?: string;
  categoryId?: string;
  destination?: FlowDestination;
  page?: number;
  pageSize?: number;
}

export function createFlow(request: CreateFlowRequest): RecycleFlow {
  const weight = request.weight ?? 0;
  const carbonReduction = calculateCarbonReduction(weight, request.destination);
  const flow: RecycleFlow = {
    id: uuidv4(),
    orderId: request.orderId,
    orderItemId: request.orderItemId,
    categoryId: request.categoryId,
    destination: request.destination,
    destinationName: getDestinationName(request.destination),
    handler: request.handler,
    weight,
    carbonReduction,
    remark: request.remark,
    createdAt: new Date().toISOString(),
  };
  store.flows.unshift(flow);
  return flow;
}

export function getFlowById(id: string): RecycleFlow | undefined {
  return store.flows.find((flow) => flow.id === id);
}

export function getFlowsByOrderId(orderId: string): RecycleFlow[] {
  return store.flows.filter((flow) => flow.orderId === orderId);
}

export function queryFlows(params: FlowQueryParams): { items: RecycleFlow[]; total: number } {
  let result = [...store.flows];

  if (params.orderId) {
    result = result.filter((flow) => flow.orderId === params.orderId);
  }
  if (params.categoryId) {
    result = result.filter((flow) => flow.categoryId === params.categoryId);
  }
  if (params.destination) {
    result = result.filter((flow) => flow.destination === params.destination);
  }

  const total = result.length;
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;
  const start = (page - 1) * pageSize;
  const items = result.slice(start, start + pageSize);

  return { items, total };
}
