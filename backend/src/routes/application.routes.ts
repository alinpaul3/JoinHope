import { Role } from '@prisma/client';
import { Router } from 'express';
import {
  getMyApplication,
  getMyApplications,
  patchWithdrawApplication,
  postApplication,
} from '../controllers/application.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  applicationIdParamSchema,
  createApplicationSchema,
} from '../validators/application.validator';

const router = Router();

// Strictly scoped to the authenticated volunteer's own applications
router.use(authenticate, requireRole(Role.VOLUNTEER));

router.post('/', validate({ body: createApplicationSchema }), postApplication);
router.get('/me', getMyApplications);
router.get('/me/:id', validate({ params: applicationIdParamSchema }), getMyApplication);
router.patch(
  '/me/:id/withdraw',
  validate({ params: applicationIdParamSchema }),
  patchWithdrawApplication
);

export default router;
