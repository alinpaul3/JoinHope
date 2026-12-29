import { api } from './api';
import type {
  AdminApplicationRecord,
  AdminApplicationStats,
  AdminDashboardData,
  AdminVolunteerRecord,
  ApiSuccessResponse,
  ApplicationStatus,
} from '../types';

export interface AdminApplicationFilters {
  projectId?: string;
  status?: ApplicationStatus | '';
}

export async function fetchAdminDashboard(): Promise<AdminDashboardData> {
  const response = await api.get<ApiSuccessResponse<AdminDashboardData>>(
    '/admin/dashboard'
  );
  return response.data.data;
}

export async function fetchAdminVolunteers(): Promise<AdminVolunteerRecord[]> {
  const response = await api.get<
    ApiSuccessResponse<{ volunteers: AdminVolunteerRecord[] }>
  >('/admin/volunteers');
  return response.data.data.volunteers;
}

export async function fetchAdminApplications(
  filters: AdminApplicationFilters = {}
): Promise<AdminApplicationRecord[]> {
  const params: Record<string, string> = {};
  if (filters.projectId) params.projectId = filters.projectId;
  if (filters.status) params.status = filters.status;

  const response = await api.get<
    ApiSuccessResponse<{ applications: AdminApplicationRecord[] }>
  >('/admin/applications', { params });
  return response.data.data.applications;
}

export async function fetchAdminApplicationStats(): Promise<AdminApplicationStats> {
  const response = await api.get<
    ApiSuccessResponse<{ stats: AdminApplicationStats }>
  >('/admin/applications/stats');
  return response.data.data.stats;
}

export async function decideAdminApplication(
  applicationId: string,
  decision: 'APPROVED' | 'REJECTED',
  rejectionReason?: string
): Promise<AdminApplicationRecord> {
  const response = await api.patch<
    ApiSuccessResponse<{ application: AdminApplicationRecord }>
  >(`/admin/applications/${applicationId}/decision`, {
    decision,
    ...(decision === 'REJECTED' && rejectionReason?.trim()
      ? { rejectionReason: rejectionReason.trim() }
      : {}),
  });
  return response.data.data.application;
}
