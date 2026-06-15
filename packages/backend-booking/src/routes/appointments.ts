import { Router, Request, Response } from 'express';
import * as appointmentService from '../services/appointmentService';
import { success, error, paginated } from '../utils/response';
import { AppointmentStatus } from '@recycle/api-contracts';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const {
    userId,
    type,
    categoryId,
    items,
    address,
    contactName,
    contactPhone,
    slotDate,
    slotStartTime,
    slotEndTime,
    storeId,
    estimatedPriceMin,
    estimatedPriceMax,
    remark,
  } = req.body;

  if (!userId || !type || !categoryId || !items || !contactName || !contactPhone || !slotDate || !slotStartTime || !slotEndTime) {
    res.status(400).json(error('缺少必填参数'));
    return;
  }

  const appointment = appointmentService.createAppointment({
    userId,
    type,
    categoryId,
    items,
    address,
    contactName,
    contactPhone,
    slotDate,
    slotStartTime,
    slotEndTime,
    storeId,
    estimatedPriceMin: estimatedPriceMin || 0,
    estimatedPriceMax: estimatedPriceMax || 0,
    remark,
  });

  if (!appointment) {
    res.status(400).json(error('预约失败，该时段已满'));
    return;
  }

  res.status(201).json(success(appointment, '预约创建成功'));
});

router.get('/', (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 10;
  const userId = req.query.userId as string | undefined;
  const status = req.query.status as AppointmentStatus | undefined;
  const collectorId = req.query.collectorId as string | undefined;

  const result = appointmentService.getAppointments({
    page,
    pageSize,
    userId,
    status,
    collectorId,
  });

  res.json(paginated(result.items, result.total, result.page, result.pageSize));
});

router.get('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const appointment = appointmentService.getAppointmentById(id);

  if (!appointment) {
    res.status(404).json(error('预约不存在'));
    return;
  }

  res.json(success(appointment));
});

router.put('/:id/cancel', (req: Request, res: Response) => {
  const { id } = req.params;
  const appointment = appointmentService.cancelAppointment(id);

  if (!appointment) {
    res.status(400).json(error('取消失败，预约不存在或状态不允许取消'));
    return;
  }

  res.json(success(appointment, '取消成功'));
});

router.put('/:id/assign', (req: Request, res: Response) => {
  const { id } = req.params;
  const { collectorId } = req.body;

  if (!collectorId) {
    res.status(400).json(error('collectorId 必填'));
    return;
  }

  const appointment = appointmentService.assignCollector(id, collectorId);

  if (!appointment) {
    res.status(400).json(error('分配失败，预约不存在或状态不允许分配'));
    return;
  }

  res.json(success(appointment, '分配成功'));
});

export default router;
