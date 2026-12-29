import { Role } from '@prisma/client';
import { Router } from 'express';
import {
  getOpportunities,
  getOpportunity,
} from '../controllers/opportunity.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  listOpportunitiesQuerySchema,
  opportunityIdParamSchema,
} from '../validators/opportunity.validator';

const router = Router();

router.use(authenticate, requireRole(Role.VOLUNTEER));

router.get('/', validate({ query: listOpportunitiesQuerySchema }), getOpportunities);
router.get('/:id', validate({ params: opportunityIdParamSchema }), getOpportunity);

export default router;
