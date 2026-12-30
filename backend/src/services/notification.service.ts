import { NotificationType, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';

type DbClient = Prisma.TransactionClient | typeof prisma;

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  eventKey: string;
  projectId?: string | null;
  applicationId?: string | null;
}

/**
 * Persists a single notification idempotently using `eventKey`.
 * Duplicate eventKeys are safely ignored so retried events never duplicate notifications.
 */
export async function createNotificationSafe(
  input: CreateNotificationInput,
  db: DbClient = prisma
): Promise<void> {
  await db.notification.createMany({
    data: [
      {
        userId: input.userId,
        type: input.type,
        title: input.title.slice(0, 150),
        message: input.message.slice(0, 1000),
        eventKey: input.eventKey.slice(0, 255),
        projectId: input.projectId ?? null,
        applicationId: input.applicationId ?? null,
      },
    ],
    skipDuplicates: true,
  });
}

/**
 * Persists multiple notifications idempotently in a single query.
 */
export async function createNotificationsBulkSafe(
  inputs: CreateNotificationInput[],
  db: DbClient = prisma
): Promise<void> {
  if (inputs.length === 0) return;

  await db.notification.createMany({
    data: inputs.map((input) => ({
      userId: input.userId,
      type: input.type,
      title: input.title.slice(0, 150),
      message: input.message.slice(0, 1000),
      eventKey: input.eventKey.slice(0, 255),
      projectId: input.projectId ?? null,
      applicationId: input.applicationId ?? null,
    })),
    skipDuplicates: true,
  });
}

export async function listUserNotifications(userId: string, unreadOnly = false) {
  const where: Prisma.NotificationWhereInput = { userId };
  if (unreadOnly) {
    where.isRead = false;
  }

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
      take: 100,
      select: {
        id: true,
        userId: true,
        projectId: true,
        applicationId: true,
        type: true,
        title: true,
        message: true,
        isRead: true,
        readAt: true,
        createdAt: true,
        project: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
    }),
    prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    }),
  ]);

  return { notifications, unreadCount };
}

export async function markNotificationRead(userId: string, notificationId: string) {
  const existing = await prisma.notification.findFirst({
    where: {
      id: notificationId,
      userId,
    },
    select: {
      id: true,
      isRead: true,
    },
  });

  if (!existing) {
    throw new ApiError(404, 'Notification not found.', 'NOTIFICATION_NOT_FOUND');
  }

  if (existing.isRead) {
    return prisma.notification.findUnique({
      where: { id: notificationId },
      select: {
        id: true,
        isRead: true,
        readAt: true,
      },
    });
  }

  return prisma.notification.update({
    where: { id: notificationId },
    data: {
      isRead: true,
      readAt: new Date(),
    },
    select: {
      id: true,
      isRead: true,
      readAt: true,
    },
  });
}

export async function markAllNotificationsRead(userId: string) {
  const result = await prisma.notification.updateMany({
    where: {
      userId,
      isRead: false,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });

  return { markedReadCount: result.count };
}
