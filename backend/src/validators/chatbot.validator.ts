import { z } from 'zod';
import { sanitizeText } from '../utils/sanitize';

export const chatMessageSchema = z.object({
  message: z
    .string({ required_error: 'Please enter a message.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Please type at least 2 characters.')
        .max(1500, 'Message must be 1,500 characters or fewer.')
    ),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1500),
      })
    )
    .max(8)
    .optional()
    .default([]),
});

export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
