import { api } from './api';
import type {
  ApiSuccessResponse,
  ParticipationType,
  Project,
  ProjectInput,
  ProjectStatus,
} from '../types';

export interface ProjectListFilters {
  status?: ProjectStatus | '';
  participationType?: ParticipationType | '';
  search?: string;
}

export async function listAdminProjects(
  filters: ProjectListFilters = {}
): Promise<Project[]> {
  const params: Record<string, string> = {};
  if (filters.status) params.status = filters.status;
  if (filters.participationType) params.participationType = filters.participationType;
  if (filters.search?.trim()) params.search = filters.search.trim();

  const response = await api.get<ApiSuccessResponse<{ projects: Project[] }>>(
    '/projects',
    { params }
  );
  return response.data.data.projects;
}

export async function getAdminProjectById(id: string): Promise<Project> {
  const response = await api.get<ApiSuccessResponse<{ project: Project }>>(
    `/projects/${id}`
  );
  return response.data.data.project;
}

export async function createAdminProject(payload: ProjectInput): Promise<Project> {
  const response = await api.post<ApiSuccessResponse<{ project: Project }>>(
    '/projects',
    payload
  );
  return response.data.data.project;
}

export async function updateAdminProject(
  id: string,
  payload: Partial<ProjectInput>
): Promise<Project> {
  const response = await api.patch<ApiSuccessResponse<{ project: Project }>>(
    `/projects/${id}`,
    payload
  );
  return response.data.data.project;
}

export async function updateAdminProjectStatus(
  id: string,
  status: ProjectStatus
): Promise<Project> {
  const response = await api.patch<ApiSuccessResponse<{ project: Project }>>(
    `/projects/${id}/status`,
    { status }
  );
  return response.data.data.project;
}
