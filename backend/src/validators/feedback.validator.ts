import { z } from 'zod';
import { sanitizeOptionalText, sanitizeText } from '../utils/sanitize';

export const feedbackProjectQuerySchema = z.object({
  projectId: z
    .union([z.string().uuid('Invalid project ID.'), z.literal('')])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
});

export const feedbackIdParamSchema = z.object({
  id: z.string().uuid('Invalid feedback ID.'),
});

export const submitFeedbackSchema = z.object({
  projectId: z
    .string({ required_error: 'Project ID is required.' })
    .uuid('Invalid project ID format.'),
  rating: z.coerce
    .number({ invalid_type_error: 'Rating must be a number between 1 and 5.' })
    .int('Rating must be a whole number.')
    .min(1, 'Rating must be between 1 and 5.')
    .max(5, 'Rating must be between 1 and 5.'),
  title: z
    .string({ required_error: 'Feedback title is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(3, 'Feedback title must be at least 3 characters.')
        .max(150, 'Feedback title must be 150 characters or fewer.')
    ),
  description: z
    .string({ required_error: 'Feedback description is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(10, 'Feedback description must be at least 10 characters.')
        .max(4000, 'Feedback description must be 4,000 characters or fewer.')
    ),
  suggestions: z
    .union([z.string().max(3000), z.literal(''), z.null()])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
});

export const updateFeedbackSchema = z
  .object({
    rating: z.coerce.number().int().min(1).max(5).optional(),
    title: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(3).max(150))
      .optional(),
    description: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(10).max(4000))
      .optional(),
    suggestions: z
      .union([z.string().max(3000), z.literal(''), z.null()])
      .optional()
      .transform((v) => sanitizeOptionalText(v)),
  })
  .strict();

export type SubmitFeedbackInput = z.infer<typeof submitFeedbackSchema>;
export type UpdateFeedbackInput = z.infer<typeof updateFeedbackSchema>;
