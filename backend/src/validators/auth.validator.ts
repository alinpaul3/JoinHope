import { z } from 'zod';

/**
 * Intentionally excludes any `role`, `firebaseUid`, or `email` fields.
 * Public registration ALWAYS creates VOLUNTEER accounts using the verified Firebase token identity.
 */
export const registerVolunteerSchema = z
  .object({
    role: z.never().optional(),
  })
  .strict();
