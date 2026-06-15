import { Router, Request, Response } from 'express';
import { FlowDestination } from '@recycle/api-contracts';
import { success, error, paginated } from '../utils/response';
import { createFlow, getFlowById, getFlowsByOrderId, queryFlows } from '../services/flowService';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  try {
    const { orderId, orderItemId, categoryId, destination, handler, weight, remark } = req.body;

    if (!orderId || !orderItemId || !categoryId || !destination || !handler) {
      return res.status(400).json(error('缺少必要参数', 400));
    }

    const validDestinations: FlowDestination[] = ['refurbish', 'resell', 'dismantle', 'eco_dispose'];
    if (!validDestinations.includes(destination as FlowDestination)) {
      return res.status(400).json(error('无效的去向类型', 400));
    }

    const flow = createFlow({
      orderId,
      orderItemId,
      categoryId,
      destination: destination as FlowDestination,
      handler,
      weight,
      remark,
    });

    return res.status(201).json(success(flow, '创建成功'));
  } catch (err) {
    return res.status(500).json(error('创建流向记录失败', 500));
  }
});

router.get('/', (req: Request, res: Response) => {
  try {
    const { orderId, categoryId, destination, page, pageSize } = req.query;

    const result = queryFlows({
      orderId: orderId as string | undefined,
      categoryId: categoryId as string | undefined,
      destination: destination as FlowDestination | undefined,
      page: page ? parseInt(page as string, 10) : undefined,
      pageSize: pageSize ? parseInt(pageSize as string, 10) : undefined,
    });

    const currentPage = page ? parseInt(page as string, 10) : 1;
    const currentPageSize = pageSize ? parseInt(pageSize as string, 10) : 10;

    return res.json(paginated(result.items, result.total, currentPage, currentPageSize));
  } catch (err) {
    return res.status(500).json(error('查询流向记录失败', 500));
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const flow = getFlowById(id);

    if (!flow) {
      return res.status(404).json(error('流向记录不存在', 404));
    }

    return res.json(success(flow));
  } catch (err) {
    return res.status(500).json(error('获取流向详情失败', 500));
  }
});

router.get('/order/:orderId', (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;
    const flows = getFlowsByOrderId(orderId);

    return res.json(success(flows));
  } catch (err) {
    return res.status(500).json(error('查询订单流向失败', 500));
  }
});

export default router;
