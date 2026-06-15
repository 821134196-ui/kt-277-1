import { Router, Request, Response } from 'express';
import { success, error, paginated } from '../utils/response';
import { getProjects, donate } from '../services/donationService';

const router = Router();

router.get('/projects', (req: Request, res: Response) => {
  const { status, page = '1', pageSize = '20' } = req.query;

  const result = getProjects(
    status as string | undefined,
    parseInt(page as string, 10),
    parseInt(pageSize as string, 10),
  );

  res.json(paginated(result.items, result.total, parseInt(page as string, 10), parseInt(pageSize as string, 10)));
});

router.post('/donate', (req: Request, res: Response) => {
  const { userId, projectId, amount } = req.body;

  if (!userId || !projectId || !amount) {
    return res.json(error('缺少必要参数', 400));
  }

  if (amount <= 0) {
    return res.json(error('捐赠金额必须大于0', 400));
  }

  const result = donate(userId, projectId, amount);

  if (!result.success) {
    return res.json(error(result.message, 400));
  }

  res.json(success({ transactionId: result.transactionId }, '捐赠成功'));
});

export default router;
