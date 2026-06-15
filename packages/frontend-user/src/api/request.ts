import axios from 'axios';
import type { ApiResponse } from '@/types';

const valuationApi = axios.create({
  baseURL: 'http://localhost:3001',
  timeout: 10000,
});

const bookingApi = axios.create({
  baseURL: 'http://localhost:3002',
  timeout: 10000,
});

const orderApi = axios.create({
  baseURL: 'http://localhost:3003',
  timeout: 10000,
});

const pointsApi = axios.create({
  baseURL: 'http://localhost:3006',
  timeout: 10000,
});

valuationApi.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
);

bookingApi.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
);

orderApi.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
);

pointsApi.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
);

export { valuationApi, bookingApi, orderApi, pointsApi };
export type { ApiResponse };
