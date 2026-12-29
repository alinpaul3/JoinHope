/**
 * Secure CLI script to provision a Hope Foundation administrator account.
 *
 * Usage (from backend/):
 *   ADMIN_EMAIL=admin@hopefoundation.org.uk ADMIN_PASSWORD='YourStrongPassword!' npm run admin:provision
 *
 * Or pass --email and --password arguments:
 *   npm run admin:provision -- --email admin@hopefoundation.org.uk --password 'YourStrongPassword!'
 *
 * If the Firebase user already exists, this script reuses its UID and promotes/ensures
 * the PostgreSQL User record has role = ADMIN. Never exposes admin creation over HTTP.
 */
import dotenv from 'dotenv';
import type { auth as FirebaseAdminAuth } from 'firebase-admin';
import { Role } from '@prisma/client';
import { getFirebaseAuth } from '../config/firebase';
import { prisma } from '../config/prisma';

dotenv.config();

function getArgValue(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  if (index === -1) return undefined;
  return process.argv[index + 1];
}

async function main(): Promise<void> {
  const email = (getArgValue('--email') ?? process.env.ADMIN_EMAIL ?? '')
    .trim()
    .toLowerCase();
  const password = getArgValue('--password') ?? process.env.ADMIN_PASSWORD ?? '';

  if (!email || !email.includes('@')) {
    console.error('Error: Provide a valid ADMIN_EMAIL env var or --email argument.');
    process.exitCode = 1;
    return;
  }

  const firebaseAuth = getFirebaseAuth();
  let firebaseUser: FirebaseAdminAuth.UserRecord;

  try {
    firebaseUser = await firebaseAuth.getUserByEmail(email);
    console.log(`Found existing Firebase user for ${email} (UID: ${firebaseUser.uid}).`);
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code: unknown }).code)
        : '';

    if (code !== 'auth/user-not-found') {
      throw err;
    }

    if (!password || password.length < 8) {
      console.error(
        'Error: Firebase user does not exist yet. Provide ADMIN_PASSWORD (min 8 chars) or --password to create it.'
      );
      process.exitCode = 1;
      return;
    }

    firebaseUser = await firebaseAuth.createUser({
      email,
      password,
      emailVerified: true,
      displayName: 'Hope Foundation Administrator',
    });
    console.log(`Created new Firebase user for ${email} (UID: ${firebaseUser.uid}).`);
  }

  const dbUser = await prisma.user.upsert({
    where: { firebaseUid: firebaseUser.uid },
    create: {
      firebaseUid: firebaseUser.uid,
      email,
      role: Role.ADMIN,
    },
    update: {
      email,
      role: Role.ADMIN,
    },
    select: {
      id: true,
      email: true,
      role: true,
    },
  });

  console.log('Administrator provisioned in PostgreSQL:', dbUser);
}

main()
  .catch((error) => {
    console.error('Failed to provision administrator:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
