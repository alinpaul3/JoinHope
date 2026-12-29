import { Request, Response } from 'express';
import {
  getVolunteerProfileByUserId,
  upsertVolunteerProfile,
} from '../services/volunteer.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { UpsertVolunteerProfileInput } from '../validators/volunteer.validator';

export const getMyProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const profile = await getVolunteerProfileByUserId(req.user.id);

  res.status(200).json({
    success: true,
    data: { profile },
  });
});

export const upsertMyProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const input = req.body as UpsertVolunteerProfileInput;
  const profile = await upsertVolunteerProfile(req.user.id, input);

  res.status(200).json({
    success: true,
    data: { profile },
    message: 'Your volunteer profile has been saved.',
  });
});
