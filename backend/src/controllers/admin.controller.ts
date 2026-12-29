import { Request, Response } from 'express';
import {
  getAdminDashboardStats,
  listVolunteersForAdmin,
} from '../services/admin.service';
import {
  decideApplicationForAdmin,
  getApplicationByIdForAdmin,
  getApplicationStatsForAdmin,
  listApplicationsForAdmin,
} from '../services/application.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  AdminListApplicationsQuery,
  ReviewApplicationDecisionInput,
} from '../validators/application.validator';

export const getDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const dashboard = await getAdminDashboardStats();

  res.status(200).json({
    success: true,
    data: dashboard,
  });
});

export const getVolunteers = asyncHandler(async (_req: Request, res: Response) => {
  const volunteers = await listVolunteersForAdmin();

  res.status(200).json({
    success: true,
    data: { volunteers },
  });
});

export const getAdminApplications = asyncHandler(
  async (req: Request, res: Response) => {
    const filters = req.query as unknown as AdminListApplicationsQuery;
    const applications = await listApplicationsForAdmin(filters);

    res.status(200).json({
      success: true,
      data: { applications },
    });
  }
);

export const getAdminApplicationStats = asyncHandler(
  async (_req: Request, res: Response) => {
    const stats = await getApplicationStatsForAdmin();

    res.status(200).json({
      success: true,
      data: { stats },
    });
  }
);

export const getAdminApplicationDetail = asyncHandler(
  async (req: Request, res: Response) => {
    const application = await getApplicationByIdForAdmin(req.params.id);

    res.status(200).json({
      success: true,
      data: { application },
    });
  }
);

export const patchAdminApplicationDecision = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
    }

    const input = req.body as ReviewApplicationDecisionInput;
    const application = await decideApplicationForAdmin(
      req.user.id,
      req.params.id,
      input
    );

    res.status(200).json({
      success: true,
      data: { application },
      message: `Application ${input.decision.toLowerCase()}.`,
    });
  }
);
