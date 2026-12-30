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
import { getAnalytics } from '../controllers/analytics.controller';
import {
  getAdminCertificates,
  patchRevokeCertificate,
  postIssueCertificate,
} from '../controllers/certificate.controller';
import {
  getAdminFaqs,
  patchFaq,
  postFaq,
  removeFaq,
} from '../controllers/faq.controller';
import { getAdminFeedback } from '../controllers/feedback.controller';
import {
  getAdminContributions,
  getAdminLifecycle,
  patchAnnouncement,
  patchContribution,
  patchMilestone,
  postAnnouncement,
  postCloseProject,
  postContribution,
  postMilestone,
  postProgressUpdate,
  removeAnnouncement,
  removeMilestone,
} from '../controllers/lifecycle.controller';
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
import { analyticsQuerySchema } from '../validators/analytics.validator';
import {
  adminCertificatesQuerySchema,
  certificateIdParamSchema,
  issueCertificateSchema,
  revokeCertificateSchema,
} from '../validators/certificate.validator';
import {
  createFaqSchema,
  faqIdParamSchema,
  listFaqsQuerySchema,
  updateFaqSchema,
} from '../validators/faq.validator';
import { feedbackProjectQuerySchema } from '../validators/feedback.validator';
import {
  announcementParamSchema,
  closeProjectSchema,
  contributionIdParamSchema,
  createAnnouncementSchema,
  createContributionSchema,
  createMilestoneSchema,
  createProgressUpdateSchema,
  lifecycleProjectParamSchema,
  listAdminContributionsQuerySchema,
  milestoneParamSchema,
  updateAnnouncementSchema,
  updateContributionSchema,
  updateMilestoneSchema,
} from '../validators/lifecycle.validator';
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

// Phase 4: Project lifecycle (progress, milestones, announcements, contributions, closure)
router.get(
  '/projects/:projectId/lifecycle',
  validate({ params: lifecycleProjectParamSchema }),
  getAdminLifecycle
);
router.post(
  '/projects/:projectId/progress',
  validate({ params: lifecycleProjectParamSchema, body: createProgressUpdateSchema }),
  postProgressUpdate
);
router.post(
  '/projects/:projectId/milestones',
  validate({ params: lifecycleProjectParamSchema, body: createMilestoneSchema }),
  postMilestone
);
router.patch(
  '/projects/:projectId/milestones/:milestoneId',
  validate({ params: milestoneParamSchema, body: updateMilestoneSchema }),
  patchMilestone
);
router.delete(
  '/projects/:projectId/milestones/:milestoneId',
  validate({ params: milestoneParamSchema }),
  removeMilestone
);
router.post(
  '/projects/:projectId/announcements',
  validate({ params: lifecycleProjectParamSchema, body: createAnnouncementSchema }),
  postAnnouncement
);
router.patch(
  '/projects/:projectId/announcements/:announcementId',
  validate({ params: announcementParamSchema, body: updateAnnouncementSchema }),
  patchAnnouncement
);
router.delete(
  '/projects/:projectId/announcements/:announcementId',
  validate({ params: announcementParamSchema }),
  removeAnnouncement
);
router.post(
  '/projects/:projectId/contributions',
  validate({ params: lifecycleProjectParamSchema, body: createContributionSchema }),
  postContribution
);
router.get(
  '/contributions',
  validate({ query: listAdminContributionsQuerySchema }),
  getAdminContributions
);
router.patch(
  '/contributions/:contributionId',
  validate({ params: contributionIdParamSchema, body: updateContributionSchema }),
  patchContribution
);
router.post(
  '/projects/:projectId/close',
  validate({ params: lifecycleProjectParamSchema, body: closeProjectSchema }),
  postCloseProject
);

// Phase 5: FAQ Knowledge Base management
router.get('/faqs', validate({ query: listFaqsQuerySchema }), getAdminFaqs);
router.post('/faqs', validate({ body: createFaqSchema }), postFaq);
router.patch(
  '/faqs/:id',
  validate({ params: faqIdParamSchema, body: updateFaqSchema }),
  patchFaq
);
router.delete('/faqs/:id', validate({ params: faqIdParamSchema }), removeFaq);

// Phase 5: Analytics & Reporting
router.get('/analytics', validate({ query: analyticsQuerySchema }), getAnalytics);

// Phase 5: Volunteer Feedback review
router.get(
  '/feedback',
  validate({ query: feedbackProjectQuerySchema }),
  getAdminFeedback
);

// Phase 5: Volunteer Certificate management
router.get(
  '/certificates',
  validate({ query: adminCertificatesQuerySchema }),
  getAdminCertificates
);
router.post(
  '/certificates',
  validate({ body: issueCertificateSchema }),
  postIssueCertificate
);
router.patch(
  '/certificates/:id/revoke',
  validate({ params: certificateIdParamSchema, body: revokeCertificateSchema }),
  patchRevokeCertificate
);

export default router;
