import { api } from './api';
import type {
  ApiSuccessResponse,
  Opportunity,
  ParticipationType,
} from '../types';

export interface OpportunityFilters {
  search?: string;
  category?: string;
  location?: string;
  skill?: string;
  participationType?: ParticipationType | '';
}

export interface OpportunityListResponse {
  opportunities: Opportunity[];
  categories: string[];
}

export async function listAvailableOpportunities(
  filters: OpportunityFilters = {}
): Promise<OpportunityListResponse> {
  const params: Record<string, string> = {};
  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.category?.trim()) params.category = filters.category.trim();
  if (filters.location?.trim()) params.location = filters.location.trim();
  if (filters.skill?.trim()) params.skill = filters.skill.trim();
  if (filters.participationType) params.participationType = filters.participationType;

  const response = await api.get<ApiSuccessResponse<OpportunityListResponse>>(
    '/opportunities',
    { params }
  );
  return response.data.data;
}

export async function getOpportunityById(id: string): Promise<Opportunity> {
  const response = await api.get<
    ApiSuccessResponse<{ opportunity: Opportunity }>
  >(`/opportunities/${id}`);
  return response.data.data.opportunity;
}
