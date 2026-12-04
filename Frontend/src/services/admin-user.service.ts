import { API_ENDPOINTS } from '@/constants/api-endpoints';
import { AdminUser, CreateAdminUserPayload, Result } from '@/types';
import { httpClient } from './http-client';

/** Admin panel accounts. Both endpoints require an authenticated admin. */
export const adminUserService = {
  async getAll(): Promise<Result<AdminUser[]>> {
    return httpClient.get<AdminUser[]>(API_ENDPOINTS.ADMIN_USERS.BASE, {
      cache: 'no-store',
    });
  },

  async create(payload: CreateAdminUserPayload): Promise<Result<AdminUser>> {
    return httpClient.post<AdminUser>(API_ENDPOINTS.ADMIN_USERS.BASE, payload, {
      timeoutMs: 8000,
    });
  },
};
