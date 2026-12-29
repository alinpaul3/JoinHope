import { Request, Response } from 'express';
import {
  getOpportunityById,
  listAvailableOpportunities,
} from '../services/opportunity.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { ListOpportunitiesQuery } from '../validators/opportunity.validator';

export const getOpportunities = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const filters = req.query as unknown as ListOpportunitiesQuery;
  const result = await listAvailableOpportunities(req.user.id, filters);

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getOpportunity = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const opportunity = await getOpportunityById(req.user.id, req.params.id);

  res.status(200).json({
    success: true,
    data: { opportunity },
  });
});
