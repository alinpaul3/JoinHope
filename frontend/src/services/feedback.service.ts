import { api } from './api';
import type {
  AdminFeedbackOverview,
  ApiSuccessResponse,
  FeedbackEligibleProject,
  VolunteerFeedbackRecord,
} from '../types';

export async function fetchMyFeedbackOverview(): Promise<{
  eligibleProjects: FeedbackEligibleProject[];
  submittedFeedback: VolunteerFeedbackRecord[];
}> {
  const response = await api.get<
    ApiSuccessResponse<{
      eligibleProjects: FeedbackEligibleProject[];
      submittedFeedback: VolunteerFeedbackRecord[];
    }>
  >('/feedback/me');
  return response.data.data;
}

export async function submitVolunteerFeedback(payload: {
  projectId: string;
  rating: number;
  title: string;
  description: string;
  suggestions?: string;
}): Promise<VolunteerFeedbackRecord> {
  const response = await api.post<
    ApiSuccessResponse<{ feedback: VolunteerFeedbackRecord }>
  >('/feedback', payload);
  return response.data.data.feedback;
}

export async function updateMyVolunteerFeedback(
  id: string,
  payload: Partial<{
    rating: number;
    title: string;
    description: string;
    suggestions: string | null;
  }>
): Promise<VolunteerFeedbackRecord> {
  const response = await api.patch<
    ApiSuccessResponse<{ feedback: VolunteerFeedbackRecord }>
  >(`/feedback/me/${id}`, payload);
  return response.data.data.feedback;
}

export async function fetchAdminFeedback(
  projectId?: string
): Promise<AdminFeedbackOverview> {
  const response = await api.get<ApiSuccessResponse<AdminFeedbackOverview>>(
    '/admin/feedback',
    { params: projectId ? { projectId } : {} }
  );
  return response.data.data;
}
