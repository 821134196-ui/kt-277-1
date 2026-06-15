import { Router, Request, Response } from 'express';
import { success, error } from '../utils/response';
import {
  getTotalCarbonStats,
  getCarbonStatsByCategory,
  getCarbonStatsByDestination,
} from '../services/carbonService';

const router = Router();

router.get('/carbon', (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const stats = getTotalCarbonStats(
      startDate as string | undefined,
      endDate as string | undefined,
    );

    return res.json(success(stats));
  } catch (err) {
    return res.status(500).json(error('获取减碳统计失败', 500));
  }
});

router.get('/carbon/by-category', (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const stats = getCarbonStatsByCategory(
      startDate as string | undefined,
      endDate as string | undefined,
    );

    return res.json(success(stats));
  } catch (err) {
    return res.status(500).json(error('获取品类减碳统计失败', 500));
  }
});

router.get('/carbon/by-destination', (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const stats = getCarbonStatsByDestination(
      startDate as string | undefined,
      endDate as string | undefined,
    );

    return res.json(success(stats));
  } catch (err) {
    return res.status(500).json(error('获取去向减碳统计失败', 500));
  }
});

export default router;
