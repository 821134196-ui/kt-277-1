import { v4 as uuidv4 } from 'uuid';
import type { Invoice } from '@recycle/api-contracts';

export interface CreateInvoiceParams {
  orderId: string;
  userId: string;
  amount: number;
  type: 'personal' | 'company';
  title: string;
  taxNumber?: string;
  email: string;
}

const invoices: Map<string, Invoice> = new Map();

export const invoiceStore = {
  create(params: CreateInvoiceParams): Invoice {
    const now = new Date().toISOString();
    const invoice: Invoice = {
      id: uuidv4(),
      orderId: params.orderId,
      userId: params.userId,
      amount: params.amount,
      type: params.type,
      title: params.title,
      taxNumber: params.taxNumber,
      email: params.email,
      status: 'requested',
      createdAt: now,
    };
    invoices.set(invoice.id, invoice);
    return invoice;
  },

  findById(id: string): Invoice | undefined {
    return invoices.get(id);
  },

  findByOrderId(orderId: string): Invoice | undefined {
    for (const invoice of invoices.values()) {
      if (invoice.orderId === orderId) {
        return invoice;
      }
    }
    return undefined;
  },

  findByUserId(userId: string): Invoice[] {
    const result: Invoice[] = [];
    for (const invoice of invoices.values()) {
      if (invoice.userId === userId) {
        result.push(invoice);
      }
    }
    return result.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  findAll(filters?: {
    userId?: string;
    status?: string;
  }): Invoice[] {
    let result = Array.from(invoices.values());
    
    if (filters?.userId) {
      result = result.filter(i => i.userId === filters.userId);
    }
    if (filters?.status) {
      result = result.filter(i => i.status === filters.status);
    }
    
    return result.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  update(id: string, updates: Partial<Invoice>): Invoice | undefined {
    const invoice = invoices.get(id);
    if (!invoice) return undefined;
    
    Object.assign(invoice, updates);
    return invoice;
  },

  issue(id: string, invoiceNo: string): Invoice | undefined {
    const invoice = invoices.get(id);
    if (!invoice) return undefined;
    
    invoice.status = 'issued';
    invoice.invoiceNo = invoiceNo;
    return invoice;
  },

  fail(id: string): Invoice | undefined {
    const invoice = invoices.get(id);
    if (!invoice) return undefined;
    
    invoice.status = 'failed';
    return invoice;
  },
};
