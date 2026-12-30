import { Request, Response } from 'express';
import {
  createFaq,
  deleteFaq,
  listFaqs,
  updateFaq,
} from '../services/faq.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { CreateFaqInput, UpdateFaqInput } from '../validators/faq.validator';

export const getPublishedFaqs = asyncHandler(async (req: Request, res: Response) => {
  const q = req.query as { search?: string; category?: string };
  const result = await listFaqs({
    search: q.search,
    category: q.category,
    publishedOnly: true,
  });
  res.status(200).json({ success: true, data: result });
});

export const getAdminFaqs = asyncHandler(async (req: Request, res: Response) => {
  const q = req.query as {
    search?: string;
    category?: string;
    includeUnpublished?: boolean;
  };
  const result = await listFaqs({
    search: q.search,
    category: q.category,
    publishedOnly: false,
  });
  res.status(200).json({ success: true, data: result });
});

export const postFaq = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  const faq = await createFaq(req.user.id, req.body as CreateFaqInput);
  res.status(201).json({
    success: true,
    data: { faq },
    message: 'FAQ entry created.',
  });
});

export const patchFaq = asyncHandler(async (req: Request, res: Response) => {
  const faq = await updateFaq(req.params.id, req.body as UpdateFaqInput);
  res.status(200).json({
    success: true,
    data: { faq },
    message: 'FAQ entry updated.',
  });
});

export const removeFaq = asyncHandler(async (req: Request, res: Response) => {
  const result = await deleteFaq(req.params.id);
  res.status(200).json({
    success: true,
    data: result,
    message: 'FAQ entry deleted.',
  });
});
