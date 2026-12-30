import { Request, Response } from 'express';
import { getAdminAnalytics } from '../services/analytics.service';
import { asyncHandler } from '../utils/asyncHandler';
import { AnalyticsQuery } from '../validators/analytics.validator';

export const getAnalytics = asyncHandler(async (req: Request, res: Response) => {
  const filters = req.query as unknown as AnalyticsQuery;
  const data = await getAdminAnalytics(filters);
  res.status(200).json({ success: true, data });
});
