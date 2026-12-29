import { Router } from 'express';
import { prisma } from '../config/prisma';
import adminRoutes from './admin.routes';
import applicationRoutes from './application.routes';
import authRoutes from './auth.routes';
import matchingRoutes from './matching.routes';
import opportunityRoutes from './opportunity.routes';
import projectRoutes from './project.routes';
import volunteerRoutes from './volunteer.routes';

const router = Router();

router.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    res.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: 'Unable to reach PostgreSQL database.',
      },
    });
  }
});

router.use('/auth', authRoutes);
router.use('/volunteers', volunteerRoutes);
router.use('/opportunities', opportunityRoutes);
router.use('/applications', applicationRoutes);
router.use('/matching', matchingRoutes);
router.use('/projects', projectRoutes);
router.use('/admin', adminRoutes);

export default router;
