import { z } from 'zod';
import { sanitizeOptionalText, sanitizeText } from '../utils/sanitize';

export const certificateIdParamSchema = z.object({
  id: z.string().uuid('Invalid certificate ID format.'),
});

export const certificateCodeParamSchema = z.object({
  certificateCode: z
    .string()
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(5, 'Enter a valid certificate ID.')
        .max(40, 'Certificate ID is too long.')
    ),
});

export const adminCertificatesQuerySchema = z.object({
  projectId: z
    .union([z.string().uuid('Invalid project ID.'), z.literal('')])
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
});

export const issueCertificateSchema = z.object({
  projectId: z
    .string({ required_error: 'Project ID is required.' })
    .uuid('Invalid project ID format.'),
  volunteerId: z
    .string({ required_error: 'Volunteer ID is required.' })
    .uuid('Invalid volunteer ID format.'),
  contributionSummary: z
    .string({ required_error: 'Contribution summary is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(10, 'Contribution summary must be at least 10 characters.')
        .max(1000, 'Contribution summary must be 1,000 characters or fewer.')
    ),
  signatoryName: z
    .string({ required_error: 'Signatory name is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Signatory name must be at least 2 characters.')
        .max(120, 'Signatory name must be 120 characters or fewer.')
    ),
});

export const revokeCertificateSchema = z.object({
  revokeReason: z
    .union([z.string().max(500), z.literal(''), z.null()])
    .optional()
    .transform((v) => sanitizeOptionalText(v)),
});

export type IssueCertificateInput = z.infer<typeof issueCertificateSchema>;
export type RevokeCertificateInput = z.infer<typeof revokeCertificateSchema>;
