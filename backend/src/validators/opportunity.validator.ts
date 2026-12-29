import { ParticipationType } from '@prisma/client';
import { z } from 'zod';
import { sanitizeText } from '../utils/sanitize';

export const opportunityIdParamSchema = z.object({
  id: z.string().uuid('Invalid project ID format.'),
});

export const listOpportunitiesQuerySchema = z.object({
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
  location: z
    .string()
    .max(150)
    .optional()
    .transform((v) => (v ? sanitizeText(v) : undefined)),
  skill: z
    .string()
    .max(60)
    .optional()
    .transform((v) => (v ? sanitizeText(v) : undefined)),
  participationType: z
    .union([z.nativeEnum(ParticipationType), z.literal('')])
    .optional()
    .transform((v) => (v ? (v as ParticipationType) : undefined)),
});

export type ListOpportunitiesQuery = z.infer<typeof listOpportunitiesQuerySchema>;
