import { Router, Request, Response } from 'express';
import { success, error } from '../utils/response';
import {
  getOverviewStats,
  getCategoryStats,
  getCollectorPerformance,
  getCollectorDetail,
  getRetentionStats,
  getTrendData,
  getUserStats,
  type Period,
} from '../services/statsService';

const router = Router();

router.get('/overview', (_req: Request, res: Response) => {
  try {
    const stats = getOverviewStats();
    res.json(success(stats));
  } catch (err) {
    res.status(500).json(error('获取总览统计失败'));
  }
});

router.get('/categories', (_req: Request, res: Response) => {
  try {
    const stats = getCategoryStats();
    res.json(success(stats));
  } catch (err) {
    res.status(500).json(error('获取品类分布统计失败'));
  }
});

router.get('/collectors', (_req: Request, res: Response) => {
  try {
    const stats = getCollectorPerformance();
    res.json(success(stats));
  } catch (err) {
    res.status(500).json(error('获取回收员绩效失败'));
  }
});

router.get('/collectors/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const detail = getCollectorDetail(id);

    if (!detail) {
      return res.status(404).json(error('回收员不存在', 404));
    }

    res.json(success(detail));
  } catch (err) {
    res.status(500).json(error('获取回收员详情失败'));
  }
});

router.get('/retention', (_req: Request, res: Response) => {
  try {
    const stats = getRetentionStats();
    res.json(success(stats));
  } catch (err) {
    res.status(500).json(error('获取复购统计失败'));
  }
});

router.get('/trend', (req: Request, res: Response) => {
  try {
    const period = (req.query.period as Period) || 'day';
    const validPeriods: Period[] = ['day', 'week', 'month', 'year'];

    if (!validPeriods.includes(period)) {
      return res.status(400).json(error('无效的时间维度', 400));
    }

    const trend = getTrendData(period);
    res.json(success(trend));
  } catch (err) {
    res.status(500).json(error('获取趋势数据失败'));
  }
});

router.get('/users', (_req: Request, res: Response) => {
  try {
    const stats = getUserStats();
    res.json(success(stats));
  } catch (err) {
    res.status(500).json(error('获取用户统计失败'));
  }
});

export default router;
