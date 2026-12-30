import { ProjectStatus } from '@prisma/client';
import { z } from 'zod';
import { sanitizeText } from '../utils/sanitize';

const optionalIsoDate = z
  .union([z.string(), z.literal('')])
  .optional()
  .transform((v) => {
    if (!v || !v.trim()) return undefined;
    return v.trim();
  })
  .refine((v) => v === undefined || !Number.isNaN(Date.parse(v)), {
    message: 'Invalid date filter.',
  })
  .transform((v) => (v ? new Date(v) : undefined));

export const analyticsQuerySchema = z.object({
  startDate: optionalIsoDate,
  endDate: optionalIsoDate,
  projectId: z
    .union([z.string().uuid('Invalid project ID.'), z.literal('')])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  category: z
    .string()
    .max(80)
    .optional()
    .transform((v) => (v ? sanitizeText(v) : undefined)),
  status: z
    .union([z.nativeEnum(ProjectStatus), z.literal('')])
    .optional()
    .transform((v) => (v ? (v as ProjectStatus) : undefined)),
});

export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>;
