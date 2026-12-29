import { Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { FirebaseTokenContext } from '../types/express';

const userPublicSelect = {
  id: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  volunteerProfile: {
    select: {
      id: true,
    },
  },
} as const;

export async function registerVolunteerAccount(firebaseContext: FirebaseTokenContext) {
  const existingByUid = await prisma.user.findUnique({
    where: { firebaseUid: firebaseContext.uid },
    select: userPublicSelect,
  });

  if (existingByUid) {
    return {
      created: false,
      user: {
        id: existingByUid.id,
        email: existingByUid.email,
        role: existingByUid.role,
        emailVerified: firebaseContext.emailVerified,
        hasProfile: Boolean(existingByUid.volunteerProfile),
        createdAt: existingByUid.createdAt,
        updatedAt: existingByUid.updatedAt,
      },
    };
  }

  // Always enforce VOLUNTEER role server-side for public registration
  const created = await prisma.user.create({
    data: {
      firebaseUid: firebaseContext.uid,
      email: firebaseContext.email,
      role: Role.VOLUNTEER,
    },
    select: userPublicSelect,
  });

  return {
    created: true,
    user: {
      id: created.id,
      email: created.email,
      role: created.role,
      emailVerified: firebaseContext.emailVerified,
      hasProfile: false,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    },
  };
}

export async function getCurrentUserSummary(userId: string, emailVerified: boolean) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: userPublicSelect,
  });

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    emailVerified,
    hasProfile: Boolean(user.volunteerProfile),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
