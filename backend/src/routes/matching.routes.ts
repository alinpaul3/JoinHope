import { Role } from '@prisma/client';
import { Router } from 'express';
import {
  getRecommendationDetail,
  getRecommendations,
} from '../controllers/matching.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  matchingProjectIdParamSchema,
  recommendationsQuerySchema,
} from '../validators/matching.validator';

const router = Router();

// Volunteers can only retrieve their own dynamically computed recommendations
router.use(authenticate, requireRole(Role.VOLUNTEER));

router.get(
  '/recommendations',
  validate({ query: recommendationsQuerySchema }),
  getRecommendations
);
router.get(
  '/recommendations/:projectId',
  validate({ params: matchingProjectIdParamSchema }),
  getRecommendationDetail
);

export default router;
