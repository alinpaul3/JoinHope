import { ParticipationType } from '@prisma/client';
import { z } from 'zod';
import {
  sanitizeOptionalText,
  sanitizeStringArray,
  sanitizeText,
} from '../utils/sanitize';

const optionalHttpUrlSchema = z
  .union([z.string().max(500, 'Image URL must be 500 characters or fewer.'), z.literal(''), z.null()])
  .optional()
  .transform((value) => sanitizeOptionalText(value))
  .refine(
    (value) => {
      if (value === null) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Profile image URL must be a valid http:// or https:// link.' }
  );

const tagListSchema = (fieldLabel: string) =>
  z
    .array(z.string().max(60, `${fieldLabel} items must be 60 characters or fewer.`))
    .max(25, `Please add at most 25 ${fieldLabel.toLowerCase()}.`)
    .default([])
    .transform((items) => sanitizeStringArray(items));

export const upsertVolunteerProfileSchema = z.object({
  fullName: z
    .string({ required_error: 'Full name is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Full name must be at least 2 characters.')
        .max(120, 'Full name must be 120 characters or fewer.')
    ),
  phone: z
    .union([z.string().max(30, 'Phone number must be 30 characters or fewer.'), z.literal(''), z.null()])
    .optional()
    .transform((value) => sanitizeOptionalText(value))
    .refine(
      (value) => value === null || /^[0-9+\-\s()]{7,30}$/.test(value),
      { message: 'Please enter a valid UK or international phone number.' }
    ),
  location: z
    .string({ required_error: 'Location is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Location must be at least 2 characters.')
        .max(150, 'Location must be 150 characters or fewer.')
    ),
  preferredLocation: z
    .union([
      z.string().max(150, 'Preferred location must be 150 characters or fewer.'),
      z.literal(''),
      z.null(),
    ])
    .optional()
    .transform((value) => sanitizeOptionalText(value)),
  preferredParticipationType: z
    .union([z.nativeEnum(ParticipationType), z.literal(''), z.null()])
    .optional()
    .transform((value) => (value ? (value as ParticipationType) : null)),
  skills: tagListSchema('Skills'),
  interests: tagListSchema('Areas of interest'),
  relevantExperience: z
    .union([
      z.string().max(2000, 'Relevant experience must be 2000 characters or fewer.'),
      z.literal(''),
      z.null(),
    ])
    .optional()
    .transform((value) => sanitizeOptionalText(value)),
  background: z
    .union([z.string().max(1000, 'Background must be 1000 characters or fewer.'), z.literal(''), z.null()])
    .optional()
    .transform((value) => sanitizeOptionalText(value)),
  availability: z
    .string({ required_error: 'Availability is required.' })
    .transform(sanitizeText)
    .pipe(
      z
        .string()
        .min(2, 'Please describe your availability.')
        .max(200, 'Availability must be 200 characters or fewer.')
    ),
  bio: z
    .union([z.string().max(1500, 'Biography must be 1500 characters or fewer.'), z.literal(''), z.null()])
    .optional()
    .transform((value) => sanitizeOptionalText(value)),
  profileImage: optionalHttpUrlSchema,
});

export type UpsertVolunteerProfileInput = z.infer<typeof upsertVolunteerProfileSchema>;
