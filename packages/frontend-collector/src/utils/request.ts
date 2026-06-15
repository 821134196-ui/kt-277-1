import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import { message } from 'antd';
import type { ApiResponse } from '@/types';

const orderService = axios.create({
  baseURL: 'http://localhost:3003',
  timeout: 10000,
});

const settlementService = axios.create({
  baseURL: 'http://localhost:3004',
  timeout: 10000,
});

const bookingService = axios.create({
  baseURL: 'http://localhost:3002',
  timeout: 10000,
});

const opsService = axios.create({
  baseURL: 'http://localhost:3007',
  timeout: 10000,
});

const services = [orderService, settlementService, bookingService, opsService];

services.forEach((service) => {
  service.interceptors.request.use(
    (config) => {
      config.headers['Content-Type'] = 'application/json';
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  service.interceptors.response.use(
    (response) => {
      const data = response.data as ApiResponse;
      if (data.code === 0 || data.code === 200) {
        return response;
      }
      message.error(data.message || '请求失败');
      return Promise.reject(new Error(data.message || '请求失败'));
    },
    (error) => {
      if (error.response) {
        const data = error.response.data as ApiResponse;
        message.error(data.message || error.response.statusText);
      } else if (error.request) {
        message.error('网络错误，请检查网络连接');
      } else {
        message.error(error.message || '请求失败');
      }
      return Promise.reject(error);
    }
  );
});

async function request<T>(service: AxiosInstance, config: AxiosRequestConfig): Promise<T> {
  const response = await service.request<ApiResponse<T>>(config);
  return response.data.data as T;
}

export { orderService, settlementService, bookingService, opsService, request };
