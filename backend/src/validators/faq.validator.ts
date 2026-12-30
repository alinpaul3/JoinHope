import { z } from 'zod';
import { sanitizeText } from '../utils/sanitize';

export const faqIdParamSchema = z.object({
  id: z.string().uuid('Invalid FAQ ID format.'),
});

export const listFaqsQuerySchema = z.object({
  search: z
    .string()
    .max(120)
    .optional()
    .transform((v) => (v ? sanitizeText(v) : undefined)),
  category: z
    .string()
    .max(100)
    .optional()
    .transform((v) => (v ? sanitizeText(v) : undefined)),
  includeUnpublished: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => v === 'true'),
});

export const createFaqSchema = z.object({
  question: z
    .string({ required_error: 'Question is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(5, 'Question must be at least 5 characters.')
        .max(300, 'Question must be 300 characters or fewer.')
    ),
  answer: z
    .string({ required_error: 'Answer is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(10, 'Answer must be at least 10 characters.')
        .max(5000, 'Answer must be 5,000 characters or fewer.')
    ),
  category: z
    .string({ required_error: 'Category is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Category must be at least 2 characters.')
        .max(100, 'Category must be 100 characters or fewer.')
    ),
  isPublished: z.boolean().optional().default(true),
});

export const updateFaqSchema = z
  .object({
    question: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(5).max(300))
      .optional(),
    answer: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(10).max(5000))
      .optional(),
    category: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(2).max(100))
      .optional(),
    isPublished: z.boolean().optional(),
  })
  .strict();

export type CreateFaqInput = z.infer<typeof createFaqSchema>;
export type UpdateFaqInput = z.infer<typeof updateFaqSchema>;
