import { Router, Request, Response } from 'express';
import { success, error, paginated } from '../utils/response';
import { getProducts, exchangeProduct } from '../services/mallService';

const router = Router();

router.get('/products', (req: Request, res: Response) => {
  const { category, page = '1', pageSize = '20' } = req.query;

  const result = getProducts(
    category as string | undefined,
    parseInt(page as string, 10),
    parseInt(pageSize as string, 10),
  );

  res.json(paginated(result.items, result.total, parseInt(page as string, 10), parseInt(pageSize as string, 10)));
});

router.post('/exchange', (req: Request, res: Response) => {
  const { userId, productId } = req.body;

  if (!userId || !productId) {
    return res.json(error('缺少必要参数', 400));
  }

  const result = exchangeProduct(userId, productId);

  if (!result.success) {
    return res.json(error(result.message, 400));
  }

  res.json(success({ orderId: result.orderId }, '兑换成功'));
});

export default router;
