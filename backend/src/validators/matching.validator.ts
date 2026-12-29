import { ApplicationStatus, ParticipationType } from '@prisma/client';
import { z } from 'zod';
import { sanitizeText } from '../utils/sanitize';

export const recommendationsQuerySchema = z.object({
  search: z
    .string()
    .max(120)
    .optional()
    .transform((v) => (v ? sanitizeText(v) : undefined)),
  category: z
    .string()
    .max(80)
    .optional()
    .transform((v) => (v ? sanitizeText(v) : undefined)),
  participationType: z
    .union([z.nativeEnum(ParticipationType), z.literal('')])
    .optional()
    .transform((v) => (v ? (v as ParticipationType) : undefined)),
  minScore: z
    .union([z.coerce.number().min(0).max(100), z.literal('')])
    .optional()
    .transform((v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0)),
});

export const matchingProjectIdParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID format.'),
});

export const adminMatchingQuerySchema = z.object({
  status: z
    .union([z.nativeEnum(ApplicationStatus), z.literal('')])
    .optional()
    .transform((v) => (v ? (v as ApplicationStatus) : undefined)),
  sortBy: z
    .enum(['score', 'appliedAt'])
    .optional()
    .default('score'),
  sortOrder: z
    .enum(['asc', 'desc'])
    .optional()
    .default('desc'),
});

export type RecommendationsQuery = z.infer<typeof recommendationsQuerySchema>;
export type AdminMatchingQuery = z.infer<typeof adminMatchingQuerySchema>;
