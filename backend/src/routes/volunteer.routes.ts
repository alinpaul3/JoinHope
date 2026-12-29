import { Role } from '@prisma/client';
import { Router } from 'express';
import { getMyProfile, upsertMyProfile } from '../controllers/volunteer.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import { upsertVolunteerProfileSchema } from '../validators/volunteer.validator';

const router = Router();

router.use(authenticate, requireRole(Role.VOLUNTEER));

// Strictly scoped to the authenticated volunteer's own userId
router.get('/me/profile', getMyProfile);
router.put(
  '/me/profile',
  validate({ body: upsertVolunteerProfileSchema }),
  upsertMyProfile
);

export default router;
