import { apiRequest } from './client';
import type { AdminLogin, AdminToken } from '../../types';

export function login(data: AdminLogin): Promise<AdminToken> {
  return apiRequest<AdminToken>('/auth/login', {
    method: 'POST',
    body: data,
    skipAuth: true,
  });
}
