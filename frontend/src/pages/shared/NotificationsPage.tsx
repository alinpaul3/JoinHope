import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import { extractApiErrorMessage } from '../../services/api';
import {
  fetchMyNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../../services/notification.service';
import {
  NOTIFICATION_TYPE_LABELS,
  type NotificationRecord,
} from '../../types';

export function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchMyNotifications(unreadOnly);
      setNotifications(result.notifications);
      setUnreadCount(result.unreadCount);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load notifications.'));
    } finally {
      setLoading(false);
    }
  }, [unreadOnly]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        unreadOnly
          ? prev.filter((n) => n.id !== id)
          : prev.map((n) =>
              n.id === id
                ? { ...n, isRead: true, readAt: new Date().toISOString() }
                : n
            )
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to mark notification as read.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    setError(null);
    try {
      await markAllNotificationsAsRead();
      if (unreadOnly) {
        setNotifications([]);
      } else {
        setNotifications((prev) =>
          prev.map((n) => ({
            ...n,
            isRead: true,
            readAt: n.readAt ?? new Date().toISOString(),
          }))
        );
      }
      setUnreadCount(0);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Unable to mark all notifications as read.')
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const getTargetLink = (notification: NotificationRecord): string | null => {
    if (user?.role === 'ADMIN') {
      if (notification.projectId) {
        return `/admin/projects/${notification.projectId}/lifecycle`;
      }
      return '/admin/dashboard';
    }

    if (
      notification.type === 'APPLICATION_APPROVED' ||
      notification.type === 'APPLICATION_REJECTED'
    ) {
      return '/volunteer/applications';
    }
    if (notification.projectId) {
      return `/volunteer/projects/${notification.projectId}`;
    }
    return null;
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-hope-700">
            <Bell className="h-4 w-4" aria-hidden="true" />
            In-App Updates
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}.`
              : 'You are all caught up.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-slate-300 bg-white p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setUnreadOnly(false)}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                !unreadOnly
                  ? 'bg-hope-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setUnreadOnly(true)}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                unreadOnly
                  ? 'bg-hope-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              isLoading={markingAll}
              onClick={handleMarkAllRead}
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              Mark all read
            </Button>
          )}
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {loading ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={unreadOnly ? 'No unread notifications' : 'No notifications yet'}
          description={
            unreadOnly
              ? 'All of your notifications have been read.'
              : 'Updates about applications, project assignments, announcements, progress, milestones, and closures will appear here.'
          }
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const targetLink = getTargetLink(n);
            return (
              <article
                key={n.id}
                className={`card-padded flex flex-col justify-between gap-4 sm:flex-row sm:items-start ${
                  n.isRead ? 'bg-white' : 'border-hope-300 bg-hope-50/40'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {!n.isRead && (
                      <span
                        className="h-2 w-2 rounded-full bg-hope-600"
                        aria-label="Unread"
                      />
                    )}
                    <Badge tone={n.isRead ? 'slate' : 'teal'}>
                      {NOTIFICATION_TYPE_LABELS[n.type]}
                    </Badge>
                    <span className="text-xs text-slate-500">
                      {new Date(n.createdAt).toLocaleString('en-GB')}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {n.title}
                  </h2>
                  <p className="text-sm text-slate-600">{n.message}</p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {targetLink && (
                    <Link to={targetLink}>
                      <Button size="sm" variant="outline">
                        Open
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </Link>
                  )}
                  {!n.isRead && (
                    <Button
                      size="sm"
                      variant="ghost"
                      isLoading={busyId === n.id}
                      onClick={() => handleMarkRead(n.id)}
                    >
                      Mark read
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
