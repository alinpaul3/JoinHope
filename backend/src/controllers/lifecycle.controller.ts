import { Request, Response } from 'express';
import {
  addProgressUpdate,
  closeProjectWithVerification,
  createAnnouncement,
  createMilestone,
  deleteAnnouncement,
  deleteMilestone,
  getAdminProjectLifecycle,
  getVolunteerAssignedProjects,
  getVolunteerOwnContributions,
  getVolunteerProjectWorkspace,
  listContributionsForAdmin,
  recordContribution,
  updateAnnouncement,
  updateContribution,
  updateMilestone,
} from '../services/lifecycle.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  CloseProjectInput,
  CreateAnnouncementInput,
  CreateContributionInput,
  CreateMilestoneInput,
  CreateProgressUpdateInput,
  ListAdminContributionsQuery,
  UpdateAnnouncementInput,
  UpdateContributionInput,
  UpdateMilestoneInput,
} from '../validators/lifecycle.validator';

// ---- Admin Controllers ----

export const getAdminLifecycle = asyncHandler(async (req: Request, res: Response) => {
  const data = await getAdminProjectLifecycle(req.params.projectId);
  res.status(200).json({ success: true, data });
});

export const postProgressUpdate = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const update = await addProgressUpdate(
    req.user.id,
    req.params.projectId,
    req.body as CreateProgressUpdateInput
  );
  res.status(201).json({
    success: true,
    data: { update },
    message: 'Progress update published.',
  });
});

export const postMilestone = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const milestone = await createMilestone(
    req.user.id,
    req.params.projectId,
    req.body as CreateMilestoneInput
  );
  res.status(201).json({
    success: true,
    data: { milestone },
    message: 'Milestone created.',
  });
});

export const patchMilestone = asyncHandler(async (req: Request, res: Response) => {
  const milestone = await updateMilestone(
    req.params.projectId,
    req.params.milestoneId,
    req.body as UpdateMilestoneInput
  );
  res.status(200).json({
    success: true,
    data: { milestone },
    message: 'Milestone updated.',
  });
});

export const removeMilestone = asyncHandler(async (req: Request, res: Response) => {
  const result = await deleteMilestone(req.params.projectId, req.params.milestoneId);
  res.status(200).json({
    success: true,
    data: result,
    message: 'Milestone deleted.',
  });
});

export const postAnnouncement = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const announcement = await createAnnouncement(
    req.user.id,
    req.params.projectId,
    req.body as CreateAnnouncementInput
  );
  res.status(201).json({
    success: true,
    data: { announcement },
    message: 'Announcement published to assigned volunteers.',
  });
});

export const patchAnnouncement = asyncHandler(async (req: Request, res: Response) => {
  const announcement = await updateAnnouncement(
    req.params.projectId,
    req.params.announcementId,
    req.body as UpdateAnnouncementInput
  );
  res.status(200).json({
    success: true,
    data: { announcement },
    message: 'Announcement updated.',
  });
});

export const removeAnnouncement = asyncHandler(async (req: Request, res: Response) => {
  const result = await deleteAnnouncement(
    req.params.projectId,
    req.params.announcementId
  );
  res.status(200).json({
    success: true,
    data: result,
    message: 'Announcement deleted.',
  });
});

export const postContribution = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const contribution = await recordContribution(
    req.user.id,
    req.params.projectId,
    req.body as CreateContributionInput
  );
  res.status(201).json({
    success: true,
    data: { contribution },
    message: 'Volunteer contribution recorded.',
  });
});

export const patchContribution = asyncHandler(async (req: Request, res: Response) => {
  const contribution = await updateContribution(
    req.params.contributionId,
    req.body as UpdateContributionInput
  );
  res.status(200).json({
    success: true,
    data: { contribution },
    message: 'Contribution record updated.',
  });
});

export const getAdminContributions = asyncHandler(async (req: Request, res: Response) => {
  const contributions = await listContributionsForAdmin(
    req.query as unknown as ListAdminContributionsQuery
  );
  res.status(200).json({
    success: true,
    data: { contributions },
  });
});

export const postCloseProject = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const result = await closeProjectWithVerification(
    req.user.id,
    req.params.projectId,
    req.body as CloseProjectInput
  );
  res.status(200).json({
    success: true,
    data: result,
    message: 'Project formally closed and completed.',
  });
});

// ---- Volunteer Controllers ----

export const getMyProjects = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const result = await getVolunteerAssignedProjects(req.user.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getMyProjectWorkspace = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const data = await getVolunteerProjectWorkspace(req.user.id, req.params.projectId);
  res.status(200).json({
    success: true,
    data,
  });
});

export const getMyContributions = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const contributions = await getVolunteerOwnContributions(req.user.id);
  res.status(200).json({
    success: true,
    data: { contributions },
  });
});
