import { Role } from '@prisma/client';

export interface AuthenticatedUser {
  id: string;
  firebaseUid: string;
  email: string;
  role: Role;
  emailVerified: boolean;
}

export interface FirebaseTokenContext {
  uid: string;
  email: string;
  emailVerified: boolean;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      firebaseContext?: FirebaseTokenContext;
    }
  }
}

export {};
