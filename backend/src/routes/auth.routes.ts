import { Router } from 'express';
import { getMe, registerVolunteer } from '../controllers/auth.controller';
import { authenticate, verifyFirebaseOnly } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { registerVolunteerSchema } from '../validators/auth.validator';

const router = Router();

// Public registration endpoint: ALWAYS creates VOLUNTEER role server-side
router.post(
  '/register',
  verifyFirebaseOnly,
  validate({ body: registerVolunteerSchema }),
  registerVolunteer
);

// Returns authenticated user summary including database-enforced role
router.get('/me', authenticate, getMe);

export default router;
