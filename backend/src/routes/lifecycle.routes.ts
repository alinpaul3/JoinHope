import { Role } from '@prisma/client';
import { Router } from 'express';
import {
  getMyContributions,
  getMyProjects,
  getMyProjectWorkspace,
} from '../controllers/lifecycle.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { lifecycleProjectParamSchema } from '../validators/lifecycle.validator';

const router = Router();

// Strictly scoped to authenticated volunteers (read-only)
router.use(authenticate, requireRole(Role.VOLUNTEER));

router.get('/my-projects', getMyProjects);
router.get(
  '/projects/:projectId',
  validate({ params: lifecycleProjectParamSchema }),
  getMyProjectWorkspace
);
router.get('/my-contributions', getMyContributions);

export default router;
