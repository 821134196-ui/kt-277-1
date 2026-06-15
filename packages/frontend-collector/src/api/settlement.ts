import { settlementService, request } from '@/utils/request';
import type { Settlement, Invoice, CreateSettlementParams, CreateInvoiceParams } from '@/types';

export async function createSettlement(params: CreateSettlementParams): Promise<Settlement> {
  return request<Settlement>(settlementService, {
    method: 'POST',
    url: '/',
    data: params,
  });
}

export async function getSettlementById(id: string): Promise<Settlement> {
  return request<Settlement>(settlementService, {
    method: 'GET',
    url: `/${id}`,
  });
}

export async function getSettlements(filters?: { userId?: string; status?: string }): Promise<{ items: Settlement[]; total: number }> {
  return request<{ items: Settlement[]; total: number }>(settlementService, {
    method: 'GET',
    url: '/',
    params: filters,
  });
}

export async function completeSettlement(id: string, transactionId?: string): Promise<{ settlement: Settlement; voucher: string }> {
  return request<{ settlement: Settlement; voucher: string }>(settlementService, {
    method: 'PUT',
    url: `/${id}/complete`,
    data: { transactionId },
  });
}

export async function createInvoice(params: CreateInvoiceParams): Promise<Invoice> {
  return request<Invoice>(settlementService, {
    method: 'POST',
    url: '/invoices',
    data: params,
  });
}

export async function getInvoiceById(id: string): Promise<Invoice> {
  return request<Invoice>(settlementService, {
    method: 'GET',
    url: `/invoices/${id}`,
  });
}

export async function getInvoices(filters?: { userId?: string; status?: string }): Promise<{ items: Invoice[]; total: number }> {
  return request<{ items: Invoice[]; total: number }>(settlementService, {
    method: 'GET',
    url: '/invoices',
    params: filters,
  });
}
