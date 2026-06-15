import { bookingApi } from './request';
import type { Appointment, AppointmentSlot, AppointmentStatus, PaginatedResponse, ApiResponse, PaginationParams } from '@/types';

interface CreateAppointmentParams {
  userId: string;
  type: string;
  categoryId: string;
  items: any[];
  address?: any;
  contactName: string;
  contactPhone: string;
  slotDate: string;
  slotStartTime: string;
  slotEndTime: string;
  storeId?: string;
  estimatedPriceMin?: number;
  estimatedPriceMax?: number;
  remark?: string;
}

interface GetAppointmentsParams extends PaginationParams {
  userId?: string;
  status?: AppointmentStatus;
  collectorId?: string;
}

export const createAppointment = (data: CreateAppointmentParams): Promise<ApiResponse<Appointment>> => {
  return bookingApi.post('/appointments', data);
};

export const getAppointments = (params: GetAppointmentsParams): Promise<ApiResponse<PaginatedResponse<Appointment>>> => {
  return bookingApi.get('/appointments', { params });
};

export const getAppointmentById = (id: string): Promise<ApiResponse<Appointment>> => {
  return bookingApi.get(`/appointments/${id}`);
};

export const cancelAppointment = (id: string): Promise<ApiResponse<Appointment>> => {
  return bookingApi.put(`/appointments/${id}/cancel`);
};

export const getSlots = (date?: string): Promise<ApiResponse<AppointmentSlot[]>> => {
  return bookingApi.get('/slots', { params: { date } });
};
