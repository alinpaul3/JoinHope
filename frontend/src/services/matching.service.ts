import { api } from './api';
import type {
  ApiSuccessResponse,
  MatchBreakdown,
  ParticipationType,
  RecommendationProject,
  RecommendationsResponse,
} from '../types';

export interface RecommendationFilters {
  search?: string;
  category?: string;
  participationType?: ParticipationType | '';
  minScore?: number;
}

export async function fetchMyRecommendations(
  filters: RecommendationFilters = {}
): Promise<RecommendationsResponse> {
  const params: Record<string, string | number> = {};
  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.category?.trim()) params.category = filters.category.trim();
  if (filters.participationType) params.participationType = filters.participationType;
  if (typeof filters.minScore === 'number' && filters.minScore > 0) {
    params.minScore = filters.minScore;
  }

  const response = await api.get<ApiSuccessResponse<RecommendationsResponse>>(
    '/matching/recommendations',
    { params }
  );
  return response.data.data;
}

export async function fetchProjectCompatibility(projectId: string): Promise<{
  project: RecommendationProject;
  match: MatchBreakdown;
  isEligibleToApply: boolean;
  hasProfile: boolean;
}> {
  const response = await api.get<
    ApiSuccessResponse<{
      project: RecommendationProject;
      match: MatchBreakdown;
      isEligibleToApply: boolean;
      hasProfile: boolean;
    }>
  >(`/matching/recommendations/${projectId}`);
  return response.data.data;
}
