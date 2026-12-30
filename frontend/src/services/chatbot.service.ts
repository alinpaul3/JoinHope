import { api } from './api';
import type { ApiSuccessResponse, ChatRecommendedProject } from '../types';

export interface ChatbotResponseData {
  reply: string;
  aiConfigured: boolean;
  recommendedProjects: ChatRecommendedProject[];
  sourcesUsed: {
    faqsCount: number;
    hasDiscoveryResults: boolean;
  };
}

export async function sendChatbotMessage(
  message: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<ChatbotResponseData> {
  const response = await api.post<ApiSuccessResponse<ChatbotResponseData>>(
    '/chatbot/message',
    {
      message,
      history: history.slice(-8),
    }
  );
  return response.data.data;
}
