import {
  Appointment,
  AppointmentStatus,
  AppointmentType,
  PaginatedResponse,
} from '@recycle/api-contracts';
import { store } from '../data/store';
import { v4 as uuidv4 } from 'uuid';
import * as slotService from './slotService';

export interface CreateAppointmentParams {
  userId: string;
  type: AppointmentType;
  categoryId: string;
  items: Array<{
    quoteId: string;
    categoryId: string;
    categoryName: string;
    attributes: Record<string, any>;
    estimatedPriceMin: number;
    estimatedPriceMax: number;
    quantity: number;
  }>;
  address?: {
    province: string;
    city: string;
    district: string;
    detail: string;
    longitude?: number;
    latitude?: number;
  };
  contactName: string;
  contactPhone: string;
  slotDate: string;
  slotStartTime: string;
  slotEndTime: string;
  storeId?: string;
  estimatedPriceMin: number;
  estimatedPriceMax: number;
  remark?: string;
}

export interface GetAppointmentsParams {
  page?: number;
  pageSize?: number;
  userId?: string;
  status?: AppointmentStatus;
  collectorId?: string;
}

export function createAppointment(params: CreateAppointmentParams): Appointment | null {
  const slot = slotService.getSlot(params.slotDate, params.slotStartTime, params.slotEndTime);
  if (!slot) return null;
  if (!slotService.isSlotAvailable(slot)) return null;

  const success = slotService.incrementSlotBooked(
    params.slotDate,
    params.slotStartTime,
    params.slotEndTime,
  );
  if (!success) return null;

  const now = new Date().toISOString();
  const appointment: Appointment = {
    id: uuidv4(),
    userId: params.userId,
    type: params.type,
    status: 'pending',
    categoryId: params.categoryId,
    items: params.items,
    address: params.address,
    contactName: params.contactName,
    contactPhone: params.contactPhone,
    slotId: `${params.slotDate}-${params.slotStartTime}-${params.slotEndTime}`,
    slotDate: params.slotDate,
    slotStartTime: params.slotStartTime,
    slotEndTime: params.slotEndTime,
    storeId: params.storeId,
    estimatedPriceMin: params.estimatedPriceMin,
    estimatedPriceMax: params.estimatedPriceMax,
    remark: params.remark,
    createdAt: now,
    updatedAt: now,
  };

  store.appointments.push(appointment);
  return appointment;
}

export function getAppointmentById(id: string): Appointment | undefined {
  return store.appointments.find((a) => a.id === id);
}

export function getAppointments(params: GetAppointmentsParams): PaginatedResponse<Appointment> {
  const page = params.page || 1;
  const pageSize = params.pageSize || 10;

  let filtered = [...store.appointments];

  if (params.userId) {
    filtered = filtered.filter((a) => a.userId === params.userId);
  }
  if (params.status) {
    filtered = filtered.filter((a) => a.status === params.status);
  }
  if (params.collectorId) {
    filtered = filtered.filter((a) => a.collectorId === params.collectorId);
  }

  filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export function cancelAppointment(id: string): Appointment | null {
  const appointment = getAppointmentById(id);
  if (!appointment) return null;

  if (appointment.status === 'completed' || appointment.status === 'cancelled') {
    return null;
  }

  appointment.status = 'cancelled';
  appointment.updatedAt = new Date().toISOString();

  slotService.decrementSlotBooked(
    appointment.slotDate,
    appointment.slotStartTime,
    appointment.slotEndTime,
  );

  return appointment;
}

export function assignCollector(id: string, collectorId: string): Appointment | null {
  const appointment = getAppointmentById(id);
  if (!appointment) return null;

  if (appointment.status === 'completed' || appointment.status === 'cancelled') {
    return null;
  }

  appointment.collectorId = collectorId;
  appointment.status = 'confirmed';
  appointment.updatedAt = new Date().toISOString();

  return appointment;
}

export function updateAppointmentStatus(id: string, status: AppointmentStatus): Appointment | null {
  const appointment = getAppointmentById(id);
  if (!appointment) return null;

  appointment.status = status;
  appointment.updatedAt = new Date().toISOString();

  return appointment;
}
