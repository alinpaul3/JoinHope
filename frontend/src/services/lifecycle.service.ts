import { api } from './api';
import type {
  AdminProjectLifecycleData,
  ApiSuccessResponse,
  MilestoneStatus,
  ProjectAnnouncementRecord,
  ProjectCompletionRecord,
  ProjectMilestoneRecord,
  ProjectProgressUpdateRecord,
  VolunteerAssignedProjectItem,
  VolunteerContributionRecord,
  VolunteerProjectWorkspaceData,
} from '../types';

// ---- Volunteer APIs ----

export async function fetchMyAssignedProjects(): Promise<{
  activeProjects: VolunteerAssignedProjectItem[];
  completedProjects: VolunteerAssignedProjectItem[];
}> {
  const response = await api.get<
    ApiSuccessResponse<{
      activeProjects: VolunteerAssignedProjectItem[];
      completedProjects: VolunteerAssignedProjectItem[];
    }>
  >('/lifecycle/my-projects');
  return response.data.data;
}

export async function fetchVolunteerProjectWorkspace(
  projectId: string
): Promise<VolunteerProjectWorkspaceData> {
  const response = await api.get<
    ApiSuccessResponse<VolunteerProjectWorkspaceData>
  >(`/lifecycle/projects/${projectId}`);
  return response.data.data;
}

export async function fetchMyContributions(): Promise<VolunteerContributionRecord[]> {
  const response = await api.get<
    ApiSuccessResponse<{ contributions: VolunteerContributionRecord[] }>
  >('/lifecycle/my-contributions');
  return response.data.data.contributions;
}

// ---- Admin APIs ----

export async function fetchAdminProjectLifecycle(
  projectId: string
): Promise<AdminProjectLifecycleData> {
  const response = await api.get<
    ApiSuccessResponse<AdminProjectLifecycleData>
  >(`/admin/projects/${projectId}/lifecycle`);
  return response.data.data;
}

export async function createAdminProgressUpdate(
  projectId: string,
  payload: {
    title: string;
    description: string;
    progressPercentage: number;
    completedActivities?: string;
    ongoingWork?: string;
    challenges?: string;
    updateDate?: string;
  }
): Promise<ProjectProgressUpdateRecord> {
  const response = await api.post<
    ApiSuccessResponse<{ update: ProjectProgressUpdateRecord }>
  >(`/admin/projects/${projectId}/progress`, payload);
  return response.data.data.update;
}

export async function createAdminMilestone(
  projectId: string,
  payload: {
    title: string;
    description?: string;
    dueDate?: string;
    status?: MilestoneStatus;
  }
): Promise<ProjectMilestoneRecord> {
  const response = await api.post<
    ApiSuccessResponse<{ milestone: ProjectMilestoneRecord }>
  >(`/admin/projects/${projectId}/milestones`, payload);
  return response.data.data.milestone;
}

export async function updateAdminMilestone(
  projectId: string,
  milestoneId: string,
  payload: {
    title?: string;
    description?: string | null;
    dueDate?: string | null;
    status?: MilestoneStatus;
  }
): Promise<ProjectMilestoneRecord> {
  const response = await api.patch<
    ApiSuccessResponse<{ milestone: ProjectMilestoneRecord }>
  >(`/admin/projects/${projectId}/milestones/${milestoneId}`, payload);
  return response.data.data.milestone;
}

export async function deleteAdminMilestone(
  projectId: string,
  milestoneId: string
): Promise<void> {
  await api.delete(`/admin/projects/${projectId}/milestones/${milestoneId}`);
}

export async function createAdminAnnouncement(
  projectId: string,
  payload: { title: string; content: string }
): Promise<ProjectAnnouncementRecord> {
  const response = await api.post<
    ApiSuccessResponse<{ announcement: ProjectAnnouncementRecord }>
  >(`/admin/projects/${projectId}/announcements`, payload);
  return response.data.data.announcement;
}

export async function updateAdminAnnouncement(
  projectId: string,
  announcementId: string,
  payload: { title?: string; content?: string }
): Promise<ProjectAnnouncementRecord> {
  const response = await api.patch<
    ApiSuccessResponse<{ announcement: ProjectAnnouncementRecord }>
  >(`/admin/projects/${projectId}/announcements/${announcementId}`, payload);
  return response.data.data.announcement;
}

export async function deleteAdminAnnouncement(
  projectId: string,
  announcementId: string
): Promise<void> {
  await api.delete(`/admin/projects/${projectId}/announcements/${announcementId}`);
}

export async function createAdminContribution(
  projectId: string,
  payload: {
    volunteerId: string;
    title: string;
    description: string;
    contributionDate: string;
  }
): Promise<VolunteerContributionRecord> {
  const response = await api.post<
    ApiSuccessResponse<{ contribution: VolunteerContributionRecord }>
  >(`/admin/projects/${projectId}/contributions`, payload);
  return response.data.data.contribution;
}

export async function updateAdminContribution(
  contributionId: string,
  payload: {
    title?: string;
    description?: string;
    contributionDate?: string;
  }
): Promise<VolunteerContributionRecord> {
  const response = await api.patch<
    ApiSuccessResponse<{ contribution: VolunteerContributionRecord }>
  >(`/admin/contributions/${contributionId}`, payload);
  return response.data.data.contribution;
}

export async function fetchAdminContributions(filters?: {
  projectId?: string;
  volunteerId?: string;
}): Promise<VolunteerContributionRecord[]> {
  const params: Record<string, string> = {};
  if (filters?.projectId) params.projectId = filters.projectId;
  if (filters?.volunteerId) params.volunteerId = filters.volunteerId;

  const response = await api.get<
    ApiSuccessResponse<{ contributions: VolunteerContributionRecord[] }>
  >('/admin/contributions', { params });
  return response.data.data.contributions;
}

export async function closeAdminProject(
  projectId: string,
  payload: {
    completionSummary: string;
    objectivesAchieved: string;
    finalOutcomes: string;
    outstandingTasks?: string;
    additionalRemarks?: string;
    completionDate: string;
    objectivesVerified: true;
    acknowledgeOutstanding?: boolean;
  }
): Promise<{
  project: { id: string; title: string; status: string };
  completion: ProjectCompletionRecord;
  releasedAssignmentsCount: number;
}> {
  const response = await api.post<
    ApiSuccessResponse<{
      project: { id: string; title: string; status: string };
      completion: ProjectCompletionRecord;
      releasedAssignmentsCount: number;
    }>
  >(`/admin/projects/${projectId}/close`, payload);
  return response.data.data;
}
