import { Role } from '@prisma/client';
import { Router } from 'express';
import {
  getAdminApplicationDetail,
  getAdminApplications,
  getAdminApplicationStats,
  getDashboard,
  getVolunteers,
  patchAdminApplicationDecision,
} from '../controllers/admin.controller';
import { getAdminProjectMatching } from '../controllers/matching.controller';
import {
  deleteProjectAssignment,
  deleteTeam,
  deleteTeamMember,
  getAllocationsOverview,
  getTeams,
  patchProjectAssignment,
  patchTeam,
  postProjectAssignment,
  postTeam,
  postTeamMember,
} from '../controllers/team.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  adminListApplicationsQuerySchema,
  applicationIdParamSchema,
  reviewApplicationDecisionSchema,
} from '../validators/application.validator';
import {
  adminMatchingQuerySchema,
  matchingProjectIdParamSchema,
} from '../validators/matching.validator';
import {
  addTeamMemberSchema,
  assignmentRouteParamSchema,
  createAssignmentSchema,
  createTeamSchema,
  projectIdRouteParamSchema,
  reassignTeamSchema,
  teamMemberRouteParamSchema,
  teamRouteParamSchema,
  updateTeamSchema,
} from '../validators/team.validator';

const router = Router();

router.use(authenticate, requireRole(Role.ADMIN));

router.get('/dashboard', getDashboard);
router.get('/volunteers', getVolunteers);

// Keep /applications/stats before /applications/:id
router.get('/applications/stats', getAdminApplicationStats);
router.get(
  '/applications',
  validate({ query: adminListApplicationsQuerySchema }),
  getAdminApplications
);
router.get(
  '/applications/:id',
  validate({ params: applicationIdParamSchema }),
  getAdminApplicationDetail
);
router.patch(
  '/applications/:id/decision',
  validate({
    params: applicationIdParamSchema,
    body: reviewApplicationDecisionSchema,
  }),
  patchAdminApplicationDecision
);

// Phase 3: Admin applicant-project matching
router.get(
  '/matching/projects/:projectId',
  validate({
    params: matchingProjectIdParamSchema,
    query: adminMatchingQuerySchema,
  }),
  getAdminProjectMatching
);

// Phase 3: Volunteer allocations & project teams
router.get(
  '/projects/:projectId/allocations',
  validate({ params: projectIdRouteParamSchema }),
  getAllocationsOverview
);
router.post(
  '/projects/:projectId/assignments',
  validate({ params: projectIdRouteParamSchema, body: createAssignmentSchema }),
  postProjectAssignment
);
router.patch(
  '/projects/:projectId/assignments/:assignmentId',
  validate({ params: assignmentRouteParamSchema, body: reassignTeamSchema }),
  patchProjectAssignment
);
router.delete(
  '/projects/:projectId/assignments/:assignmentId',
  validate({ params: assignmentRouteParamSchema }),
  deleteProjectAssignment
);

router.get(
  '/projects/:projectId/teams',
  validate({ params: projectIdRouteParamSchema }),
  getTeams
);
router.post(
  '/projects/:projectId/teams',
  validate({ params: projectIdRouteParamSchema, body: createTeamSchema }),
  postTeam
);
router.patch(
  '/projects/:projectId/teams/:teamId',
  validate({ params: teamRouteParamSchema, body: updateTeamSchema }),
  patchTeam
);
router.delete(
  '/projects/:projectId/teams/:teamId',
  validate({ params: teamRouteParamSchema }),
  deleteTeam
);
router.post(
  '/projects/:projectId/teams/:teamId/members',
  validate({ params: teamRouteParamSchema, body: addTeamMemberSchema }),
  postTeamMember
);
router.delete(
  '/projects/:projectId/teams/:teamId/members/:assignmentId',
  validate({ params: teamMemberRouteParamSchema }),
  deleteTeamMember
);

export default router;
