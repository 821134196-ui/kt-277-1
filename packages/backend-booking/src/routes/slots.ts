import { Router, Request, Response } from 'express';
import * as slotService from '../services/slotService';
import { success, error } from '../utils/response';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { date } = req.query;

  if (!date || typeof date !== 'string') {
    res.status(400).json(error('date 参数必填'));
    return;
  }

  const slots = slotService.getSlotsByDate(date);
  res.json(success(slots));
});

export default router;
