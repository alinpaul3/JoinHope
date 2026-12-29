import { Request, Response } from 'express';
import {
  getAdminProjectApplicantMatching,
  getVolunteerProjectCompatibility,
  getVolunteerRecommendations,
} from '../services/matchingQuery.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  AdminMatchingQuery,
  RecommendationsQuery,
} from '../validators/matching.validator';

export const getRecommendations = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const filters = req.query as unknown as RecommendationsQuery;
  const result = await getVolunteerRecommendations(req.user.id, filters);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getRecommendationDetail = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
    }

    const result = await getVolunteerProjectCompatibility(
      req.user.id,
      req.params.projectId
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  }
);

export const getAdminProjectMatching = asyncHandler(
  async (req: Request, res: Response) => {
    const query = req.query as unknown as AdminMatchingQuery;
    const result = await getAdminProjectApplicantMatching(req.params.projectId, query);

    res.status(200).json({
      success: true,
      data: result,
    });
  }
);
