import type { ApiResponse } from '@recycle/api-contracts';

export function success<T>(data: T, message = 'success'): ApiResponse<T> {
  return {
    code: 0,
    message,
    data,
    timestamp: Date.now()
  };
}

export function error(message: string, code = 1, data?: any): ApiResponse {
  return {
    code,
    message,
    data,
    timestamp: Date.now()
  };
}
