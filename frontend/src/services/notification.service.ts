import { api } from './api';
import type { ApiSuccessResponse, NotificationRecord } from '../types';

export async function fetchMyNotifications(unreadOnly = false): Promise<{
  notifications: NotificationRecord[];
  unreadCount: number;
}> {
  const response = await api.get<
    ApiSuccessResponse<{
      notifications: NotificationRecord[];
      unreadCount: number;
    }>
  >('/notifications', {
    params: unreadOnly ? { unreadOnly: 'true' } : {},
  });
  return response.data.data;
}

export async function markNotificationAsRead(notificationId: string): Promise<void> {
  await api.patch(`/notifications/${notificationId}/read`);
}

export async function markAllNotificationsAsRead(): Promise<{
  markedReadCount: number;
}> {
  const response = await api.patch<
    ApiSuccessResponse<{ markedReadCount: number }>
  >('/notifications/read-all');
  return response.data.data;
}
