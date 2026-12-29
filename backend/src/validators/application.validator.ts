import { ApplicationStatus } from '@prisma/client';
import { z } from 'zod';
import { sanitizeOptionalText } from '../utils/sanitize';

export const applicationIdParamSchema = z.object({
  id: z.string().uuid('Invalid application ID format.'),
});

export const createApplicationSchema = z.object({
  projectId: z
    .string({ required_error: 'Project ID is required.' })
    .uuid('Invalid project ID format.'),
  motivation: z
    .union([
      z.string().max(2000, 'Motivation statement must be 2,000 characters or fewer.'),
      z.literal(''),
      z.null(),
    ])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
});

export const adminListApplicationsQuerySchema = z.object({
  projectId: z
    .union([z.string().uuid('Invalid project ID filter.'), z.literal('')])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  status: z
    .union([z.nativeEnum(ApplicationStatus), z.literal('')])
    .optional()
    .transform((v) => (v ? (v as ApplicationStatus) : undefined)),
});

export const reviewApplicationDecisionSchema = z
  .object({
    decision: z.enum(['APPROVED', 'REJECTED'] as const, {
      errorMap: () => ({
        message: 'Decision must be APPROVED or REJECTED.',
      }),
    }),
    rejectionReason: z
      .union([
        z.string().max(1000, 'Rejection reason must be 1,000 characters or fewer.'),
        z.literal(''),
        z.null(),
      ])
      .optional()
      .transform((v) => sanitizeOptionalText(v)),
  })
  .strict();

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type AdminListApplicationsQuery = z.infer<typeof adminListApplicationsQuerySchema>;
export type ReviewApplicationDecisionInput = z.infer<
  typeof reviewApplicationDecisionSchema
>;
