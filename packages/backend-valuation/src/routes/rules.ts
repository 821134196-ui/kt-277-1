import { Router, Request, Response } from 'express';
import { ruleService } from '../services/ruleService';
import { success, error } from '../utils/response';
import type { ValuationRule } from '@recycle/api-contracts';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { categoryId } = req.query;
  const rules = ruleService.getAllRules(
    categoryId ? String(categoryId) : undefined
  );
  res.json(success(rules));
});

router.post('/', (req: Request, res: Response) => {
  const body = req.body as Omit<ValuationRule, 'id'>;

  if (!body.name || !body.categoryId || !body.type) {
    return res.status(400).json(error('缺少必要参数', 400));
  }

  const newRule = ruleService.createRule(body);
  res.status(201).json(success(newRule, '规则创建成功'));
});

router.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body as Partial<ValuationRule>;

  const updatedRule = ruleService.updateRule(id, updates);
  if (!updatedRule) {
    return res.status(404).json(error('规则不存在', 404));
  }

  res.json(success(updatedRule, '规则更新成功'));
});

router.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const deleted = ruleService.deleteRule(id);

  if (!deleted) {
    return res.status(404).json(error('规则不存在', 404));
  }

  res.json(success(null, '规则删除成功'));
});

export default router;
