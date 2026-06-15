import { Router, Request, Response } from 'express';
import * as collectorService from '../services/collectorService';
import { success, error } from '../utils/response';

const router = Router();

router.get('/schedules', (req: Request, res: Response) => {
  const { date, collectorId } = req.query;

  const schedules = collectorService.getCollectorSchedules(
    date as string | undefined,
    collectorId as string | undefined,
  );

  res.json(success(schedules));
});

router.post('/schedules', (req: Request, res: Response) => {
  const { collectorId, date, slots } = req.body;

  if (!collectorId || !date || !slots) {
    res.status(400).json(error('缺少必填参数'));
    return;
  }

  const schedule = collectorService.setCollectorSchedule({
    collectorId,
    date,
    slots,
  });

  if (!schedule) {
    res.status(404).json(error('回收员不存在'));
    return;
  }

  res.status(201).json(success(schedule, '排班设置成功'));
});

router.get('/', (_req: Request, res: Response) => {
  const collectors = collectorService.getCollectors();
  res.json(success(collectors));
});

export default router;
