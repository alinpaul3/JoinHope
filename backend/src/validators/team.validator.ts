import { z } from 'zod';
import { sanitizeOptionalText, sanitizeText } from '../utils/sanitize';

export const projectIdRouteParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID format.'),
});

export const assignmentRouteParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID format.'),
  assignmentId: z.string().uuid('Invalid assignment ID format.'),
});

export const teamRouteParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID format.'),
  teamId: z.string().uuid('Invalid team ID format.'),
});

export const teamMemberRouteParamSchema = z.object({
  projectId: z.string().uuid('Invalid project ID format.'),
  teamId: z.string().uuid('Invalid team ID format.'),
  assignmentId: z.string().uuid('Invalid assignment ID format.'),
});

export const createAssignmentSchema = z.object({
  volunteerId: z
    .string({ required_error: 'Volunteer ID is required.' })
    .uuid('Invalid volunteer ID format.'),
  teamId: z
    .union([z.string().uuid('Invalid team ID format.'), z.literal(''), z.null()])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const reassignTeamSchema = z.object({
  teamId: z
    .union([z.string().uuid('Invalid team ID format.'), z.literal(''), z.null()])
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const createTeamSchema = z.object({
  name: z
    .string({ required_error: 'Team name is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Team name must be at least 2 characters.')
        .max(120, 'Team name must be 120 characters or fewer.')
    ),
  description: z
    .union([
      z.string().max(500, 'Team description must be 500 characters or fewer.'),
      z.literal(''),
      z.null(),
    ])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
});

export const updateTeamSchema = z
  .object({
    name: z
      .string()
      .transform(sanitizeText)
      .pipe(
        z
          .string()
          .min(2, 'Team name must be at least 2 characters.')
          .max(120, 'Team name must be 120 characters or fewer.')
      )
      .optional(),
    description: z
      .union([
        z.string().max(500, 'Team description must be 500 characters or fewer.'),
        z.literal(''),
        z.null(),
      ])
      .optional()
      .transform((v) => sanitizeOptionalText(v)),
  })
  .strict();

export const addTeamMemberSchema = z.object({
  assignmentId: z
    .string({ required_error: 'Assignment ID is required.' })
    .uuid('Invalid assignment ID format.'),
});

export type CreateAssignmentInput = z.infer<typeof createAssignmentSchema>;
export type ReassignTeamInput = z.infer<typeof reassignTeamSchema>;
export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;
export type AddTeamMemberInput = z.infer<typeof addTeamMemberSchema>;
