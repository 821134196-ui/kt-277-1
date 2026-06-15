import { Router, Request, Response } from 'express';
import type { ApiResponse } from '@recycle/api-contracts';
import {
  createInvoice,
  getInvoiceById,
  getInvoices,
} from '../services/invoiceService';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { orderId, userId, type, title, taxNumber, email } = req.body;

    if (!orderId) {
      const response: ApiResponse = {
        code: 400,
        message: 'orderId is required',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    if (!type) {
      const response: ApiResponse = {
        code: 400,
        message: 'type is required',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    if (!title) {
      const response: ApiResponse = {
        code: 400,
        message: 'title is required',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    if (!email) {
      const response: ApiResponse = {
        code: 400,
        message: 'email is required',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    if (type !== 'personal' && type !== 'company') {
      const response: ApiResponse = {
        code: 400,
        message: 'Invalid invoice type',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    const result = await createInvoice({
      orderId,
      userId,
      type,
      title,
      taxNumber,
      email,
    });

    if (!result.success) {
      const response: ApiResponse = {
        code: 400,
        message: result.error || 'Failed to create invoice',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    const response: ApiResponse = {
      code: 200,
      message: 'Invoice requested successfully',
      data: result.invoice,
      timestamp: Date.now(),
    };
    res.status(201).json(response);
  } catch (error) {
    const response: ApiResponse = {
      code: 500,
      message: 'Internal server error',
      timestamp: Date.now(),
    };
    res.status(500).json(response);
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const invoice = getInvoiceById(id);

    if (!invoice) {
      const response: ApiResponse = {
        code: 404,
        message: 'Invoice not found',
        timestamp: Date.now(),
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      code: 200,
      message: 'Success',
      data: invoice,
      timestamp: Date.now(),
    };
    res.json(response);
  } catch (error) {
    const response: ApiResponse = {
      code: 500,
      message: 'Internal server error',
      timestamp: Date.now(),
    };
    res.status(500).json(response);
  }
});

router.get('/', (req: Request, res: Response) => {
  try {
    const { userId, status } = req.query;
    const filters: { userId?: string; status?: string } = {};

    if (typeof userId === 'string') {
      filters.userId = userId;
    }
    if (typeof status === 'string') {
      filters.status = status;
    }

    const invoices = getInvoices(filters);

    const response: ApiResponse = {
      code: 200,
      message: 'Success',
      data: {
        items: invoices,
        total: invoices.length,
      },
      timestamp: Date.now(),
    };
    res.json(response);
  } catch (error) {
    const response: ApiResponse = {
      code: 500,
      message: 'Internal server error',
      timestamp: Date.now(),
    };
    res.status(500).json(response);
  }
});

export default router;
