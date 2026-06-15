import { invoiceStore, type CreateInvoiceParams } from '../data/invoiceStore';
import { settlementStore } from '../data/settlementStore';
import type { Invoice } from '@recycle/api-contracts';

export interface CreateInvoiceRequest {
  orderId: string;
  userId?: string;
  type: 'personal' | 'company';
  title: string;
  taxNumber?: string;
  email: string;
}

export interface InvoiceResult {
  success: boolean;
  invoice?: Invoice;
  error?: string;
}

export async function createInvoice(
  req: CreateInvoiceRequest
): Promise<InvoiceResult> {
  const settlement = settlementStore.findByOrderId(req.orderId);
  
  if (!settlement) {
    return {
      success: false,
      error: 'Settlement not found for this order',
    };
  }

  if (settlement.status !== 'completed') {
    return {
      success: false,
      error: 'Cannot issue invoice: settlement not completed',
    };
  }

  const existingInvoice = invoiceStore.findByOrderId(req.orderId);
  if (existingInvoice) {
    return {
      success: false,
      error: 'Invoice already exists for this order',
    };
  }

  if (req.type === 'company' && !req.taxNumber) {
    return {
      success: false,
      error: 'Tax number is required for company invoice',
    };
  }

  const userId = req.userId || settlement.userId;

  const params: CreateInvoiceParams = {
    orderId: req.orderId,
    userId,
    amount: settlement.totalAmount,
    type: req.type,
    title: req.title,
    taxNumber: req.taxNumber,
    email: req.email,
  };

  const invoice = invoiceStore.create(params);

  if (settlement) {
    settlementStore.update(settlement.id, {
      invoiceRequested: true,
      invoiceId: invoice.id,
    });
  }

  return {
    success: true,
    invoice,
  };
}

export function getInvoiceById(id: string): Invoice | undefined {
  return invoiceStore.findById(id);
}

export function getInvoices(filters?: {
  userId?: string;
  status?: string;
}): Invoice[] {
  return invoiceStore.findAll(filters);
}

export function issueInvoice(id: string, invoiceNo: string): InvoiceResult {
  const invoice = invoiceStore.issue(id, invoiceNo);
  
  if (!invoice) {
    return {
      success: false,
      error: 'Invoice not found',
    };
  }

  return {
    success: true,
    invoice,
  };
}
