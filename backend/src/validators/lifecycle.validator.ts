import { MilestoneStatus } from '@prisma/client';
import { z } from 'zod';
import { sanitizeOptionalText, sanitizeText } from '../utils/sanitize';

const optionalDateSchema = z
  .union([z.string(), z.literal(''), z.null()])
  .optional()
  .transform((v) => {
    if (v === null || v === undefined) return null;
    const trimmed = v.trim();
    return trimmed.length === 0 ? null : trimmed;
  })
  .refine((v) => v === null || !Number.isNaN(Date.parse(v)), {
    message: 'Please provide a valid date.',
  })
  .transform((v) => (v ? new Date(v) : null));

const requiredDateSchema = (label: string) =>
  z
    .string({ required_error: `${label} is required.` })
    .refine((v) => !Number.isNaN(Date.parse(v)), {
      message: `${label} must be a valid date.`,
    })
    .transform((v) => new Date(v));

export const lifecycleProjectParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID format.'),
});

export const milestoneParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID format.'),
  milestoneId: z.string().uuid('Invalid milestone ID format.'),
});

export const announcementParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID format.'),
  announcementId: z.string().uuid('Invalid announcement ID format.'),
});

export const contributionIdParamSchema = z.object({
  contributionId: z.string().uuid('Invalid contribution ID format.'),
});

export const createProgressUpdateSchema = z.object({
  title: z
    .string({ required_error: 'Title is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(3, 'Title must be at least 3 characters.')
        .max(150, 'Title must be 150 characters or fewer.')
    ),
  description: z
    .string({ required_error: 'Description is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(5, 'Description must be at least 5 characters.')
        .max(5000, 'Description must be 5,000 characters or fewer.')
    ),
  progressPercentage: z.coerce
    .number({ invalid_type_error: 'Progress percentage must be a number.' })
    .int('Progress percentage must be a whole number.')
    .min(0, 'Progress percentage cannot be negative.')
    .max(100, 'Progress percentage cannot exceed 100.'),
  completedActivities: z
    .union([z.string().max(3000), z.literal(''), z.null()])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
  ongoingWork: z
    .union([z.string().max(3000), z.literal(''), z.null()])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
  challenges: z
    .union([z.string().max(3000), z.literal(''), z.null()])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
  updateDate: optionalDateSchema,
});

export const createMilestoneSchema = z.object({
  title: z
    .string({ required_error: 'Milestone title is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Milestone title must be at least 2 characters.')
        .max(150, 'Milestone title must be 150 characters or fewer.')
    ),
  description: z
    .union([z.string().max(1000), z.literal(''), z.null()])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
  dueDate: optionalDateSchema,
  status: z.nativeEnum(MilestoneStatus).optional().default(MilestoneStatus.UPCOMING),
});

export const updateMilestoneSchema = z
  .object({
    title: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(2).max(150))
      .optional(),
    description: z
      .union([z.string().max(1000), z.literal(''), z.null()])
      .optional()
      .transform((v) => sanitizeOptionalText(v)),
    dueDate: optionalDateSchema,
    status: z.nativeEnum(MilestoneStatus).optional(),
  })
  .strict();

export const createAnnouncementSchema = z.object({
  title: z
    .string({ required_error: 'Announcement title is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(3, 'Announcement title must be at least 3 characters.')
        .max(150, 'Announcement title must be 150 characters or fewer.')
    ),
  content: z
    .string({ required_error: 'Announcement content is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(5, 'Announcement content must be at least 5 characters.')
        .max(5000, 'Announcement content must be 5,000 characters or fewer.')
    ),
});

export const updateAnnouncementSchema = z
  .object({
    title: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(3).max(150))
      .optional(),
    content: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(5).max(5000))
      .optional(),
  })
  .strict();

export const createContributionSchema = z.object({
  volunteerId: z
    .string({ required_error: 'Volunteer ID is required.' })
    .uuid('Invalid volunteer ID format.'),
  title: z
    .string({ required_error: 'Contribution title is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(3, 'Contribution title must be at least 3 characters.')
        .max(150, 'Contribution title must be 150 characters or fewer.')
    ),
  description: z
    .string({ required_error: 'Contribution description is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(5, 'Contribution description must be at least 5 characters.')
        .max(3000, 'Contribution description must be 3,000 characters or fewer.')
    ),
  contributionDate: requiredDateSchema('Contribution date'),
});

export const updateContributionSchema = z
  .object({
    title: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(3).max(150))
      .optional(),
    description: z
      .string()
      .transform(sanitizeText)
      .pipe(z.string().min(5).max(3000))
      .optional(),
    contributionDate: requiredDateSchema('Contribution date').optional(),
  })
  .strict();

export const listAdminContributionsQuerySchema = z.object({
  projectId: z
    .union([z.string().uuid('Invalid project ID.'), z.literal('')])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  volunteerId: z
    .union([z.string().uuid('Invalid volunteer ID.'), z.literal('')])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
});

export const closeProjectSchema = z.object({
  completionSummary: z
    .string({ required_error: 'Completion summary is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(10, 'Completion summary must be at least 10 characters.')
        .max(5000, 'Completion summary must be 5,000 characters or fewer.')
    ),
  objectivesAchieved: z
    .string({ required_error: 'Objectives achieved is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(5, 'Please describe the objectives achieved.')
        .max(4000, 'Objectives achieved must be 4,000 characters or fewer.')
    ),
  finalOutcomes: z
    .string({ required_error: 'Final outcomes are required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(5, 'Please describe the final outcomes.')
        .max(4000, 'Final outcomes must be 4,000 characters or fewer.')
    ),
  outstandingTasks: z
    .union([z.string().max(3000), z.literal(''), z.null()])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
  additionalRemarks: z
    .union([z.string().max(3000), z.literal(''), z.null()])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
  completionDate: requiredDateSchema('Completion date'),
  objectivesVerified: z.literal(true, {
    errorMap: () => ({
      message:
        'You must explicitly verify that the project objectives have been fulfilled before closing.',
    }),
  }),
  acknowledgeOutstanding: z.boolean().optional().default(false),
});

export type CreateProgressUpdateInput = z.infer<typeof createProgressUpdateSchema>;
export type CreateMilestoneInput = z.infer<typeof createMilestoneSchema>;
export type UpdateMilestoneInput = z.infer<typeof updateMilestoneSchema>;
export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;
export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;
export type CreateContributionInput = z.infer<typeof createContributionSchema>;
export type UpdateContributionInput = z.infer<typeof updateContributionSchema>;
export type ListAdminContributionsQuery = z.infer<
  typeof listAdminContributionsQuerySchema
>;
export type CloseProjectInput = z.infer<typeof closeProjectSchema>;
