import { Router, Request, Response } from 'express';
import type { ApiResponse } from '@recycle/api-contracts';
import {
  createSettlement,
  getSettlementById,
  getSettlements,
  completeSettlement,
  generateSettlementVoucher,
} from '../services/settlementService';
import type { SettlementMethod } from '@recycle/api-contracts';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { orderId, method, pointsUsed, transferAccount, userId } = req.body;

    if (!orderId) {
      const response: ApiResponse = {
        code: 400,
        message: 'orderId is required',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    if (!method) {
      const response: ApiResponse = {
        code: 400,
        message: 'method is required',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    const validMethods: SettlementMethod[] = ['cash', 'transfer', 'points', 'mixed'];
    if (!validMethods.includes(method)) {
      const response: ApiResponse = {
        code: 400,
        message: 'Invalid settlement method',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    const result = await createSettlement({
      orderId,
      method,
      pointsUsed,
      transferAccount,
      userId,
    });

    if (!result.success) {
      const response: ApiResponse = {
        code: 400,
        message: result.error || 'Failed to create settlement',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    const response: ApiResponse = {
      code: 200,
      message: 'Settlement created successfully',
      data: result.settlement,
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
    const settlement = getSettlementById(id);

    if (!settlement) {
      const response: ApiResponse = {
        code: 404,
        message: 'Settlement not found',
        timestamp: Date.now(),
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse = {
      code: 200,
      message: 'Success',
      data: settlement,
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

    const settlements = getSettlements(filters);

    const response: ApiResponse = {
      code: 200,
      message: 'Success',
      data: {
        items: settlements,
        total: settlements.length,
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

router.put('/:id/complete', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { transactionId } = req.body;

    const result = completeSettlement(id, transactionId);

    if (!result.success) {
      const response: ApiResponse = {
        code: 400,
        message: result.error || 'Failed to complete settlement',
        timestamp: Date.now(),
      };
      return res.status(400).json(response);
    }

    const voucher = generateSettlementVoucher(result.settlement!);

    const response: ApiResponse = {
      code: 200,
      message: 'Settlement completed successfully',
      data: {
        settlement: result.settlement,
        voucher,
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
