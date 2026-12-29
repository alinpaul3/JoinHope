import { NextFunction, Request, Response } from 'express';
import { getFirebaseAuth } from '../config/firebase';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';

function extractBearerToken(req: Request): string {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication token is required.', 'AUTH_TOKEN_MISSING');
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    throw new ApiError(401, 'Authentication token is empty.', 'AUTH_TOKEN_MISSING');
  }

  return token;
}

async function verifyFirebaseToken(token: string) {
  try {
    const auth = getFirebaseAuth();
    const decoded = await auth.verifyIdToken(token);

    if (!decoded.email) {
      throw new ApiError(
        401,
        'Verified Firebase account does not have an email address.',
        'AUTH_EMAIL_MISSING'
      );
    }

    return {
      uid: decoded.uid,
      email: decoded.email.toLowerCase(),
      emailVerified: Boolean(decoded.email_verified),
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    const firebaseCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code: unknown }).code)
        : '';

    if (firebaseCode === 'auth/id-token-expired') {
      throw new ApiError(
        401,
        'Your session has expired. Please sign in again.',
        'AUTH_TOKEN_EXPIRED'
      );
    }

    if (firebaseCode === 'auth/id-token-revoked') {
      throw new ApiError(
        401,
        'Your session has been revoked. Please sign in again.',
        'AUTH_TOKEN_REVOKED'
      );
    }

    if (
      firebaseCode === 'auth/argument-error' ||
      firebaseCode === 'auth/invalid-id-token'
    ) {
      throw new ApiError(401, 'Invalid authentication token.', 'AUTH_TOKEN_INVALID');
    }

    throw new ApiError(
      503,
      'Authentication verification service is unavailable. Please check backend Firebase configuration.',
      'AUTH_SERVICE_UNAVAILABLE'
    );
  }
}

/**
 * Verifies the Firebase ID token only (does not require an existing PostgreSQL user).
 * Used exclusively for initial volunteer registration sync.
 */
export const verifyFirebaseOnly = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const token = extractBearerToken(req);
    req.firebaseContext = await verifyFirebaseToken(token);
    next();
  }
);

/**
 * Verifies the Firebase ID token AND resolves the corresponding PostgreSQL user and role.
 */
export const authenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const token = extractBearerToken(req);
    const firebaseContext = await verifyFirebaseToken(token);

    const dbUser = await prisma.user.findUnique({
      where: { firebaseUid: firebaseContext.uid },
      select: {
        id: true,
        firebaseUid: true,
        email: true,
        role: true,
      },
    });

    if (!dbUser) {
      throw new ApiError(
        401,
        'Account record not found. Please complete volunteer registration or contact an administrator.',
        'USER_NOT_PROVISIONED'
      );
    }

    req.firebaseContext = firebaseContext;
    req.user = {
      ...dbUser,
      emailVerified: firebaseContext.emailVerified,
    };

    next();
  }
);
