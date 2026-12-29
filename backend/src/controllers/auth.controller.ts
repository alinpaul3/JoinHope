import { Request, Response } from 'express';
import {
  getCurrentUserSummary,
  registerVolunteerAccount,
} from '../services/auth.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';

export const registerVolunteer = asyncHandler(async (req: Request, res: Response) => {
  if (!req.firebaseContext) {
    throw new ApiError(401, 'Authentication token is required.', 'AUTH_TOKEN_MISSING');
  }

  const result = await registerVolunteerAccount(req.firebaseContext);

  res.status(result.created ? 201 : 200).json({
    success: true,
    data: {
      user: result.user,
    },
    message: result.created
      ? 'Volunteer account created successfully.'
      : 'Volunteer account is already registered.',
  });
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const user = await getCurrentUserSummary(req.user.id, req.user.emailVerified);

  res.status(200).json({
    success: true,
    data: { user },
  });
});
