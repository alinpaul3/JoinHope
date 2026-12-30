import { api } from './api';
import type {
  AdminAnalyticsData,
  ApiSuccessResponse,
  ProjectStatus,
} from '../types';

export interface AnalyticsFilters {
  startDate?: string;
  endDate?: string;
  projectId?: string;
  category?: string;
  status?: ProjectStatus | '';
}

export async function fetchAdminAnalytics(
  filters: AnalyticsFilters = {}
): Promise<AdminAnalyticsData> {
  const params: Record<string, string> = {};
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (filters.projectId) params.projectId = filters.projectId;
  if (filters.category) params.category = filters.category;
  if (filters.status) params.status = filters.status;

  const response = await api.get<ApiSuccessResponse<AdminAnalyticsData>>(
    '/admin/analytics',
    { params }
  );
  return response.data.data;
}
