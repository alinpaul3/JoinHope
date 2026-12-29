import { Role } from '@prisma/client';
import { Router } from 'express';
import {
  getProject,
  getProjects,
  patchProject,
  patchProjectStatus,
  postProject,
} from '../controllers/project.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createProjectSchema,
  listProjectsQuerySchema,
  projectIdParamSchema,
  updateProjectSchema,
  updateProjectStatusSchema,
} from '../validators/project.validator';

const router = Router();

// Phase 1: Project management is administrator-only (enforced server-side).
// Phase 2 will introduce a separate public directory endpoint for OPEN projects.
router.use(authenticate, requireRole(Role.ADMIN));

router.get('/', validate({ query: listProjectsQuerySchema }), getProjects);
router.post('/', validate({ body: createProjectSchema }), postProject);
router.get('/:id', validate({ params: projectIdParamSchema }), getProject);
router.patch(
  '/:id',
  validate({ params: projectIdParamSchema, body: updateProjectSchema }),
  patchProject
);
router.patch(
  '/:id/status',
  validate({ params: projectIdParamSchema, body: updateProjectStatusSchema }),
  patchProjectStatus
);

export default router;
