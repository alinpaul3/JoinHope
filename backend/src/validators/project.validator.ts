import { ParticipationType, ProjectStatus } from '@prisma/client';
import { z } from 'zod';
import {
  sanitizeOptionalText,
  sanitizeStringArray,
  sanitizeText,
} from '../utils/sanitize';

export const projectIdParamSchema = z.object({
  id: z.string().uuid('Invalid project ID format.'),
});

export const listProjectsQuerySchema = z.object({
  status: z.nativeEnum(ProjectStatus).optional(),
  participationType: z.nativeEnum(ParticipationType).optional(),
  search: z
    .string()
    .max(100)
    .optional()
    .transform((v) => (v ? sanitizeText(v) : undefined)),
});

const dateStringSchema = (label: string) =>
  z
    .string({ required_error: `${label} is required.` })
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: `${label} must be a valid date.`,
    })
    .transform((value) => new Date(value));

const optionalDateStringSchema = (label: string) =>
  z
    .union([z.string(), z.literal(''), z.null()])
    .optional()
    .transform((value) => {
      if (value === null || value === undefined) return null;
      const trimmed = value.trim();
      return trimmed.length === 0 ? null : trimmed;
    })
    .refine((value) => value === null || !Number.isNaN(Date.parse(value)), {
      message: `${label} must be a valid date.`,
    })
    .transform((value) => (value ? new Date(value) : null));

const baseProjectFields = {
  title: z
    .string({ required_error: 'Project title is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(3, 'Project title must be at least 3 characters.')
        .max(150, 'Project title must be 150 characters or fewer.')
    ),
  description: z
    .string({ required_error: 'Project description is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(10, 'Project description must be at least 10 characters.')
        .max(5000, 'Project description must be 5000 characters or fewer.')
    ),
  objectives: z
    .string({ required_error: 'Project objectives are required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(10, 'Project objectives must be at least 10 characters.')
        .max(3000, 'Project objectives must be 3000 characters or fewer.')
    ),
  category: z
    .string({ required_error: 'Project category is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Project category must be at least 2 characters.')
        .max(80, 'Project category must be 80 characters or fewer.')
    ),
  location: z
    .string({ required_error: 'Project location is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Project location must be at least 2 characters.')
        .max(150, 'Project location must be 150 characters or fewer.')
    ),
  requiredSkills: z
    .array(z.string().max(60, 'Each skill must be 60 characters or fewer.'))
    .max(25, 'Please list at most 25 required skills.')
    .transform((items) => sanitizeStringArray(items)),
  volunteerCapacity: z.coerce
    .number({ invalid_type_error: 'Volunteers required must be a number.' })
    .int('Volunteers required must be a whole number.')
    .min(1, 'At least 1 volunteer is required.')
    .max(1000, 'Volunteer capacity cannot exceed 1,000.'),
  startDate: dateStringSchema('Start date'),
  endDate: optionalDateStringSchema('End date'),
  expectedDuration: z
    .union([z.string().max(100), z.literal(''), z.null()])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
  applicationDeadline: dateStringSchema('Application deadline'),
  participationType: z.nativeEnum(ParticipationType, {
    errorMap: () => ({
      message: 'Participation type must be On-site, Remote, or Hybrid.',
    }),
  }),
};

export const createProjectSchema = z
  .object({
    ...baseProjectFields,
    requiredSkills: baseProjectFields.requiredSkills.optional().default([]),
    status: z.nativeEnum(ProjectStatus).optional().default(ProjectStatus.DRAFT),
  })
  .superRefine((data, ctx) => {
    if (data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date cannot be earlier than the start date.',
      });
    }
    if (data.endDate && data.applicationDeadline > data.endDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['applicationDeadline'],
        message: 'Application deadline cannot be after the project end date.',
      });
    }
  });

export const updateProjectSchema = z
  .object({
    ...baseProjectFields,
    status: z.nativeEnum(ProjectStatus).optional(),
  })
  .partial()
  .superRefine((data, ctx) => {
    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date cannot be earlier than the start date.',
      });
    }
    if (data.endDate && data.applicationDeadline && data.applicationDeadline > data.endDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['applicationDeadline'],
        message: 'Application deadline cannot be after the project end date.',
      });
    }
  });

export const updateProjectStatusSchema = z.object({
  status: z.nativeEnum(ProjectStatus, {
    errorMap: () => ({
      message: 'Invalid project status.',
    }),
  }),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type UpdateProjectStatusInput = z.infer<typeof updateProjectStatusSchema>;
export type ListProjectsQuery = z.infer<typeof listProjectsQuerySchema>;
