import { Request, Response } from 'express';
import {
  listUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notification.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';

export const getMyNotifications = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const unreadOnly = Boolean((req.query as { unreadOnly?: boolean }).unreadOnly);
  const result = await listUserNotifications(req.user.id, unreadOnly);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const patchNotificationRead = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
    }

    const updated = await markNotificationRead(req.user.id, req.params.id);

    res.status(200).json({
      success: true,
      data: { notification: updated },
      message: 'Notification marked as read.',
    });
  }
);

export const patchAllNotificationsRead = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
    }

    const result = await markAllNotificationsRead(req.user.id);

    res.status(200).json({
      success: true,
      data: result,
      message: 'All notifications marked as read.',
    });
  }
);
