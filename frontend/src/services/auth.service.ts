import { api } from './api';
import type { ApiSuccessResponse, UserSummary } from '../types';

export async function registerVolunteerOnBackend(idToken: string): Promise<UserSummary> {
  const response = await api.post<ApiSuccessResponse<{ user: UserSummary }>>(
    '/auth/register',
    {},
    {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    }
  );
  return response.data.data.user;
}

export async function fetchCurrentUser(idToken?: string): Promise<UserSummary> {
  const response = await api.get<ApiSuccessResponse<{ user: UserSummary }>>('/auth/me', {
    ...(idToken
      ? {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        }
      : {}),
  });
  return response.data.data.user;
}
