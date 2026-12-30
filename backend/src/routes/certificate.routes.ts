import { Role } from '@prisma/client';
import { Router } from 'express';
import {
  downloadCertificatePdf,
  getMyCertificates,
  getPublicVerifyCertificate,
} from '../controllers/certificate.controller';
import { authenticate } from '../middleware/auth.middleware';
import { createRateLimiter } from '../middleware/rateLimit.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  certificateCodeParamSchema,
  certificateIdParamSchema,
} from '../validators/certificate.validator';

const router = Router();

const verifyRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 30,
  message: 'Too many certificate verification attempts. Please wait a minute and try again.',
});

// Public verification endpoint (minimal fields only, rate-limited)
router.get(
  '/verify/:certificateCode',
  verifyRateLimiter,
  validate({ params: certificateCodeParamSchema }),
  getPublicVerifyCertificate
);

// Authenticated volunteer's own certificates
router.get('/me', authenticate, requireRole(Role.VOLUNTEER), getMyCertificates);

// Authenticated download (owner or ADMIN enforced inside service)
router.get(
  '/:id/download',
  authenticate,
  validate({ params: certificateIdParamSchema }),
  downloadCertificatePdf
);

export default router;
