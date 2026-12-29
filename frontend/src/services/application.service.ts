import { api } from './api';
import type { ApiSuccessResponse, VolunteerApplication } from '../types';

export async function submitVolunteerApplication(
  projectId: string,
  motivation?: string
): Promise<VolunteerApplication> {
  const response = await api.post<
    ApiSuccessResponse<{ application: VolunteerApplication }>
  >('/applications', {
    projectId,
    motivation: motivation?.trim() ?? '',
  });
  return response.data.data.application;
}

export async function listMyApplications(): Promise<VolunteerApplication[]> {
  const response = await api.get<
    ApiSuccessResponse<{ applications: VolunteerApplication[] }>
  >('/applications/me');
  return response.data.data.applications;
}

export async function withdrawMyApplication(
  applicationId: string
): Promise<VolunteerApplication> {
  const response = await api.patch<
    ApiSuccessResponse<{ application: VolunteerApplication }>
  >(`/applications/me/${applicationId}/withdraw`);
  return response.data.data.application;
}
