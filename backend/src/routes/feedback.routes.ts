import { Role } from '@prisma/client';
import { Router } from 'express';
import {
  getMyFeedback,
  patchMyFeedback,
  postFeedback,
} from '../controllers/feedback.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  feedbackIdParamSchema,
  submitFeedbackSchema,
  updateFeedbackSchema,
} from '../validators/feedback.validator';

const router = Router();

router.use(authenticate, requireRole(Role.VOLUNTEER));

router.get('/me', getMyFeedback);
router.post('/', validate({ body: submitFeedbackSchema }), postFeedback);
router.patch(
  '/me/:id',
  validate({ params: feedbackIdParamSchema, body: updateFeedbackSchema }),
  patchMyFeedback
);

export default router;
