import { Request, Response } from 'express';
import {
  getMyApplicationById,
  listMyApplications,
  submitApplication,
  withdrawMyApplication,
} from '../services/application.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { CreateApplicationInput } from '../validators/application.validator';

export const postApplication = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const input = req.body as CreateApplicationInput;
  const application = await submitApplication(req.user.id, input);

  res.status(201).json({
    success: true,
    data: { application },
    message: 'Your application has been submitted successfully.',
  });
});

export const getMyApplications = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const applications = await listMyApplications(req.user.id);

  res.status(200).json({
    success: true,
    data: { applications },
  });
});

export const getMyApplication = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const application = await getMyApplicationById(req.user.id, req.params.id);

  res.status(200).json({
    success: true,
    data: { application },
  });
});

export const patchWithdrawApplication = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
    }

    const application = await withdrawMyApplication(req.user.id, req.params.id);

    res.status(200).json({
      success: true,
      data: { application },
      message: 'Your application has been withdrawn.',
    });
  }
);
