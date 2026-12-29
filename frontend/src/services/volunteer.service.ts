import { api } from './api';
import type {
  ApiSuccessResponse,
  VolunteerProfile,
  VolunteerProfileInput,
} from '../types';

export async function getMyVolunteerProfile(): Promise<VolunteerProfile | null> {
  const response = await api.get<
    ApiSuccessResponse<{ profile: VolunteerProfile | null }>
  >('/volunteers/me/profile');
  return response.data.data.profile;
}

export async function saveMyVolunteerProfile(
  payload: VolunteerProfileInput
): Promise<VolunteerProfile> {
  const response = await api.put<ApiSuccessResponse<{ profile: VolunteerProfile }>>(
    '/volunteers/me/profile',
    payload
  );
  return response.data.data.profile;
}
