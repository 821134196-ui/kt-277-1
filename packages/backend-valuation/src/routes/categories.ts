import { Router, Request, Response } from 'express';
import { categoryService } from '../services/categoryService';
import { success, error } from '../utils/response';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const categories = categoryService.getCategoryTree();
  res.json(success(categories));
});

router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const category = categoryService.getCategoryById(id);
  if (!category) {
    return res.status(404).json(error('类目不存在', 404));
  }
  res.json(success(category));
});

router.get('/:id/attributes', (req: Request, res: Response) => {
  const { id } = req.params;
  const category = categoryService.getCategoryById(id);
  if (!category) {
    return res.status(404).json(error('类目不存在', 404));
  }
  const attributes = categoryService.getAttributesByCategoryId(id);
  res.json(success(attributes));
});

export default router;
