import { Router } from 'express';
import {
  getMyNotifications,
  patchAllNotificationsRead,
  patchNotificationRead,
} from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  listNotificationsQuerySchema,
  notificationIdParamSchema,
} from '../validators/notification.validator';

const router = Router();

// Accessible to both VOLUNTEER and ADMIN; strictly scoped to req.user.id
router.use(authenticate);

router.get('/', validate({ query: listNotificationsQuerySchema }), getMyNotifications);
router.patch('/read-all', patchAllNotificationsRead);
router.patch(
  '/:id/read',
  validate({ params: notificationIdParamSchema }),
  patchNotificationRead
);

export default router;
