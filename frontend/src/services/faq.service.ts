import { api } from './api';
import type { ApiSuccessResponse, FaqRecord } from '../types';

export async function fetchPublishedFaqs(filters?: {
  search?: string;
  category?: string;
}): Promise<{ faqs: FaqRecord[]; categories: string[] }> {
  const params: Record<string, string> = {};
  if (filters?.search?.trim()) params.search = filters.search.trim();
  if (filters?.category) params.category = filters.category;

  const response = await api.get<
    ApiSuccessResponse<{ faqs: FaqRecord[]; categories: string[] }>
  >('/faqs', { params });
  return response.data.data;
}

export async function fetchAdminFaqs(filters?: {
  search?: string;
  category?: string;
}): Promise<{ faqs: FaqRecord[]; categories: string[] }> {
  const params: Record<string, string> = {};
  if (filters?.search?.trim()) params.search = filters.search.trim();
  if (filters?.category) params.category = filters.category;

  const response = await api.get<
    ApiSuccessResponse<{ faqs: FaqRecord[]; categories: string[] }>
  >('/admin/faqs', { params });
  return response.data.data;
}

export async function createAdminFaq(payload: {
  question: string;
  answer: string;
  category: string;
  isPublished: boolean;
}): Promise<FaqRecord> {
  const response = await api.post<ApiSuccessResponse<{ faq: FaqRecord }>>(
    '/admin/faqs',
    payload
  );
  return response.data.data.faq;
}

export async function updateAdminFaq(
  id: string,
  payload: Partial<{
    question: string;
    answer: string;
    category: string;
    isPublished: boolean;
  }>
): Promise<FaqRecord> {
  const response = await api.patch<ApiSuccessResponse<{ faq: FaqRecord }>>(
    `/admin/faqs/${id}`,
    payload
  );
  return response.data.data.faq;
}

export async function deleteAdminFaq(id: string): Promise<void> {
  await api.delete(`/admin/faqs/${id}`);
}
