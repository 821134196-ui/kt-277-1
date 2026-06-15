import { Router, Request, Response } from 'express';
import { ApiResponse } from '@recycle/api-contracts';
import { orderService } from '../services/orderService';

const router = Router();

function success<T>(data: T, message = 'success'): ApiResponse<T> {
  return {
    code: 0,
    message,
    data,
    timestamp: Date.now(),
  };
}

function error(message: string, code = -1): ApiResponse<null> {
  return {
    code,
    message,
    data: null,
    timestamp: Date.now(),
  };
}

router.get('/orders', (req: Request, res: Response) => {
  try {
    const { status, collectorId } = req.query;
    const orders = orderService.listOrders(
      status as string | undefined,
      collectorId as string | undefined
    );
    res.json(success(orders));
  } catch (e) {
    const err = e as Error;
    res.status(500).json(error(err.message));
  }
});

router.get('/orders/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const order = orderService.getOrder(id);
    if (!order) {
      res.status(404).json(error('订单不存在'));
      return;
    }
    res.json(success(order));
  } catch (e) {
    const err = e as Error;
    res.status(500).json(error(err.message));
  }
});

router.put('/orders/:id/accept', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { collectorId } = req.body;

    if (!collectorId) {
      res.status(400).json(error('缺少回收员ID'));
      return;
    }

    const order = orderService.acceptOrder({
      orderId: id,
      collectorId,
    });

    if (!order) {
      res.status(400).json(error('接单失败，订单状态不正确或订单不存在'));
      return;
    }

    res.json(success(order, '接单成功'));
  } catch (e) {
    const err = e as Error;
    res.status(500).json(error(err.message));
  }
});

router.put('/orders/:id/arrive', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const order = orderService.arriveAtSite(id);

    if (!order) {
      res.status(400).json(error('确认到达失败，订单状态不正确或订单不存在'));
      return;
    }

    res.json(success(order, '已确认到达'));
  } catch (e) {
    const err = e as Error;
    res.status(500).json(error(err.message));
  }
});

router.put('/orders/:id/inspect', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { collectorId, overallCondition, notes, photos, itemInspections } = req.body;

    if (!collectorId) {
      res.status(400).json(error('缺少回收员ID'));
      return;
    }
    if (!overallCondition) {
      res.status(400).json(error('缺少整体成色评估'));
      return;
    }
    if (!itemInspections || !Array.isArray(itemInspections)) {
      res.status(400).json(error('缺少物品核验信息'));
      return;
    }

    const order = orderService.submitInspection({
      orderId: id,
      collectorId,
      overallCondition,
      notes,
      photos: photos || [],
      itemInspections,
    });

    if (!order) {
      res.status(400).json(error('提交核验失败，订单状态不正确或订单不存在'));
      return;
    }

    res.json(success(order, '核验结果已提交'));
  } catch (e) {
    const err = e as Error;
    res.status(500).json(error(err.message));
  }
});

router.put('/orders/:id/adjust-price', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { collectorId, orderItemId, newPrice, reason } = req.body;

    if (!collectorId) {
      res.status(400).json(error('缺少回收员ID'));
      return;
    }
    if (newPrice === undefined || newPrice === null) {
      res.status(400).json(error('缺少新价格'));
      return;
    }
    if (!reason || reason.trim() === '') {
      res.status(400).json(error('必须填写调价理由'));
      return;
    }

    const order = orderService.adjustPrice({
      orderId: id,
      collectorId,
      orderItemId,
      newPrice,
      reason,
    });

    if (!order) {
      res.status(400).json(error('调价失败，订单状态不正确或订单不存在'));
      return;
    }

    res.json(success(order, '价格已调整'));
  } catch (e) {
    const err = e as Error;
    res.status(500).json(error(err.message));
  }
});

router.put('/orders/:id/weigh', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { collectorId, orderItemId, weight, unit, pricePerUnit } = req.body;

    if (!collectorId) {
      res.status(400).json(error('缺少回收员ID'));
      return;
    }
    if (weight === undefined || weight === null) {
      res.status(400).json(error('缺少重量'));
      return;
    }
    if (!unit) {
      res.status(400).json(error('缺少重量单位'));
      return;
    }
    if (pricePerUnit === undefined || pricePerUnit === null) {
      res.status(400).json(error('缺少单价'));
      return;
    }

    const order = orderService.weighOrder({
      orderId: id,
      collectorId,
      orderItemId,
      weight,
      unit,
      pricePerUnit,
    });

    if (!order) {
      res.status(400).json(error('称重失败，订单状态不正确或订单不存在'));
      return;
    }

    res.json(success(order, '称重记录已保存'));
  } catch (e) {
    const err = e as Error;
    res.status(500).json(error(err.message));
  }
});

router.put('/orders/:id/confirm', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { signedBy } = req.body;

    if (!signedBy) {
      res.status(400).json(error('缺少用户签名'));
      return;
    }

    const order = orderService.confirmPrice({
      orderId: id,
      signedBy,
    });

    if (!order) {
      res.status(400).json(error('确认失败，订单状态不正确或订单不存在'));
      return;
    }

    res.json(success(order, '价格已确认'));
  } catch (e) {
    const err = e as Error;
    res.status(500).json(error(err.message));
  }
});

router.get('/orders/:id/verify-price', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const isValid = orderService.verifyFinalPrice(id);
    res.json(success({ valid: isValid }));
  } catch (e) {
    const err = e as Error;
    res.status(500).json(error(err.message));
  }
});

export default router;
