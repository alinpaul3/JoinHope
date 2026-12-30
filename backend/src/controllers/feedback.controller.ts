import { Request, Response } from 'express';
import {
  getVolunteerFeedbackOverview,
  listFeedbackForAdmin,
  submitVolunteerFeedback,
  updateOwnVolunteerFeedback,
} from '../services/feedback.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  SubmitFeedbackInput,
  UpdateFeedbackInput,
} from '../validators/feedback.validator';

export const getMyFeedback = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const data = await getVolunteerFeedbackOverview(req.user.id);
  res.status(200).json({ success: true, data });
});

export const postFeedback = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const feedback = await submitVolunteerFeedback(
    req.user.id,
    req.body as SubmitFeedbackInput
  );
  res.status(201).json({
    success: true,
    data: { feedback },
    message: 'Thank you for submitting your project feedback.',
  });
});

export const patchMyFeedback = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const feedback = await updateOwnVolunteerFeedback(
    req.user.id,
    req.params.id,
    req.body as UpdateFeedbackInput
  );
  res.status(200).json({
    success: true,
    data: { feedback },
    message: 'Your feedback has been updated.',
  });
});

export const getAdminFeedback = asyncHandler(async (req: Request, res: Response) => {
  const projectId = (req.query as { projectId?: string }).projectId;
  const data = await listFeedbackForAdmin(projectId);
  res.status(200).json({ success: true, data });
});
