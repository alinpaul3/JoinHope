import { Request, Response } from 'express';
import { handleChatbotMessage } from '../services/chatbot.service';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { ChatMessageInput } from '../validators/chatbot.validator';

export const postChatMessage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication is required.', 'AUTH_REQUIRED');
  }

  const result = await handleChatbotMessage(
    { id: req.user.id, role: req.user.role },
    req.body as ChatMessageInput
  );

  res.status(200).json({
    success: true,
    data: result,
  });
});
