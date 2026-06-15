import { Router, Request, Response } from 'express';
import { valuationService } from '../services/valuationService';
import { success, error } from '../utils/response';
import type { ValuationRequest } from '@recycle/api-contracts';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const requestBody = req.body as ValuationRequest;

  if (!requestBody.categoryId) {
    return res.status(400).json(error('缺少类目ID', 400));
  }

  if (!requestBody.attributes) {
    return res.status(400).json(error('缺少属性参数', 400));
  }

  try {
    const result = valuationService.calculateValuation(requestBody);
    res.json(success(result, '估价成功'));
  } catch (err) {
    res.status(500).json(error('估价失败', 500));
  }
});

router.get('/:quoteId', (req: Request, res: Response) => {
  const { quoteId } = req.params;
  const result = valuationService.getValuationByQuoteId(quoteId);

  if (!result) {
    return res.status(404).json(error('估价记录不存在', 404));
  }

  res.json(success(result));
});

export default router;
