import type { ApiResponse, PaginatedResponse } from '@recycle/api-contracts';

export function success<T>(data: T, message = 'success'): ApiResponse<T> {
  return {
    code: 0,
    message,
    data,
    timestamp: Date.now(),
  };
}

export function error(message: string, code = -1): ApiResponse<null> {
  return {
    code,
    message,
    data: null,
    timestamp: Date.now(),
  };
}

export function paginated<T>(
  items: T[],
  total: number,
  page: number,
  pageSize: number,
): ApiResponse<PaginatedResponse<T>> {
  const totalPages = Math.ceil(total / pageSize);
  return success({
    items,
    total,
    page,
    pageSize,
    totalPages,
  });
}
