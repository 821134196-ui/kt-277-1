import { Router, Request, Response } from 'express';
import { success, error, paginated } from '../utils/response';
import { getAccount, getTransactions, earnPoints, spendPoints, refundPoints } from '../services/pointsService';

const router = Router();

router.get('/account/:userId', (req: Request, res: Response) => {
  const { userId } = req.params;
  const account = getAccount(userId);

  if (!account) {
    return res.json(error('账户不存在', 404));
  }

  res.json(success(account));
});

router.get('/transactions', (req: Request, res: Response) => {
  const { userId, page = '1', pageSize = '20' } = req.query;

  if (!userId) {
    return res.json(error('缺少 userId 参数', 400));
  }

  const result = getTransactions(
    userId as string,
    parseInt(page as string, 10),
    parseInt(pageSize as string, 10),
  );

  res.json(paginated(result.items, result.total, parseInt(page as string, 10), parseInt(pageSize as string, 10)));
});

router.post('/earn', (req: Request, res: Response) => {
  const { userId, amount, source, description, orderId } = req.body;

  if (!userId || !amount || !source || !description) {
    return res.json(error('缺少必要参数', 400));
  }

  if (amount <= 0) {
    return res.json(error('积分数量必须大于0', 400));
  }

  const result = earnPoints(userId, amount, source, description, orderId);
  res.json(success(result, '积分增加成功'));
});

router.post('/spend', (req: Request, res: Response) => {
  const { userId, amount, source, description, orderId } = req.body;

  if (!userId || !amount || !source || !description) {
    return res.json(error('缺少必要参数', 400));
  }

  if (amount <= 0) {
    return res.json(error('积分数量必须大于0', 400));
  }

  const result = spendPoints(userId, amount, source, description, orderId);

  if (!result.success) {
    return res.json(error(result.message, 400));
  }

  res.json(success({ account: result.account, transaction: result.transaction }, '积分消费成功'));
});

router.post('/refund', (req: Request, res: Response) => {
  const { userId, amount, description, orderId } = req.body;

  if (!userId || !amount || !description) {
    return res.json(error('缺少必要参数', 400));
  }

  if (amount <= 0) {
    return res.json(error('积分数量必须大于0', 400));
  }

  const result = refundPoints(userId, amount, description, orderId);

  if (!result.success) {
    return res.json(error(result.message, 400));
  }

  res.json(success({ account: result.account, transaction: result.transaction }, '积分退还成功'));
});

export default router;
