import { api } from './api';
import type {
  AdminProjectMatchingResponse,
  ApiSuccessResponse,
  ApplicationStatus,
  ProjectAllocationsOverview,
  ProjectAssignmentMember,
  ProjectTeamRecord,
} from '../types';

export interface AdminMatchingFilters {
  status?: ApplicationStatus | '';
  sortBy?: 'score' | 'appliedAt';
  sortOrder?: 'asc' | 'desc';
}

export async function fetchAdminProjectMatching(
  projectId: string,
  filters: AdminMatchingFilters = {}
): Promise<AdminProjectMatchingResponse> {
  const params: Record<string, string> = {};
  if (filters.status) params.status = filters.status;
  if (filters.sortBy) params.sortBy = filters.sortBy;
  if (filters.sortOrder) params.sortOrder = filters.sortOrder;

  const response = await api.get<ApiSuccessResponse<AdminProjectMatchingResponse>>(
    `/admin/matching/projects/${projectId}`,
    { params }
  );
  return response.data.data;
}

export async function fetchProjectAllocationsOverview(
  projectId: string
): Promise<ProjectAllocationsOverview> {
  const response = await api.get<ApiSuccessResponse<ProjectAllocationsOverview>>(
    `/admin/projects/${projectId}/allocations`
  );
  return response.data.data;
}

export async function assignVolunteer(
  projectId: string,
  volunteerId: string,
  teamId?: string | null
): Promise<ProjectAssignmentMember> {
  const response = await api.post<
    ApiSuccessResponse<{ assignment: ProjectAssignmentMember }>
  >(`/admin/projects/${projectId}/assignments`, {
    volunteerId,
    teamId: teamId || null,
  });
  return response.data.data.assignment;
}

export async function reassignAssignmentTeam(
  projectId: string,
  assignmentId: string,
  teamId: string | null
): Promise<ProjectAssignmentMember> {
  const response = await api.patch<
    ApiSuccessResponse<{ assignment: ProjectAssignmentMember }>
  >(`/admin/projects/${projectId}/assignments/${assignmentId}`, {
    teamId,
  });
  return response.data.data.assignment;
}

export async function removeAssignmentFromProject(
  projectId: string,
  assignmentId: string
): Promise<void> {
  await api.delete(`/admin/projects/${projectId}/assignments/${assignmentId}`);
}

export async function createTeam(
  projectId: string,
  payload: { name: string; description?: string }
): Promise<ProjectTeamRecord> {
  const response = await api.post<ApiSuccessResponse<{ team: ProjectTeamRecord }>>(
    `/admin/projects/${projectId}/teams`,
    payload
  );
  return response.data.data.team;
}

export async function updateTeam(
  projectId: string,
  teamId: string,
  payload: { name?: string; description?: string | null }
): Promise<ProjectTeamRecord> {
  const response = await api.patch<ApiSuccessResponse<{ team: ProjectTeamRecord }>>(
    `/admin/projects/${projectId}/teams/${teamId}`,
    payload
  );
  return response.data.data.team;
}

export async function deleteTeam(projectId: string, teamId: string): Promise<void> {
  await api.delete(`/admin/projects/${projectId}/teams/${teamId}`);
}

export async function addMemberToTeam(
  projectId: string,
  teamId: string,
  assignmentId: string
): Promise<ProjectAssignmentMember> {
  const response = await api.post<
    ApiSuccessResponse<{ assignment: ProjectAssignmentMember }>
  >(`/admin/projects/${projectId}/teams/${teamId}/members`, {
    assignmentId,
  });
  return response.data.data.assignment;
}

export async function removeMemberFromTeam(
  projectId: string,
  teamId: string,
  assignmentId: string
): Promise<ProjectAssignmentMember> {
  const response = await api.delete<
    ApiSuccessResponse<{ assignment: ProjectAssignmentMember }>
  >(`/admin/projects/${projectId}/teams/${teamId}/members/${assignmentId}`);
  return response.data.data.assignment;
}
