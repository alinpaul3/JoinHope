import admin from 'firebase-admin';
import { env } from './env';

let initialized = false;

export function getFirebaseAdmin(): typeof admin {
  if (initialized || admin.apps.length > 0) {
    initialized = true;
    return admin;
  }

  const { projectId, clientEmail, privateKey, googleApplicationCredentials } = env.firebase;

  if (projectId && clientEmail && privateKey) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    initialized = true;
    return admin;
  }

  if (googleApplicationCredentials) {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
    initialized = true;
    return admin;
  }

  throw new Error(
    'Firebase Admin SDK is not configured. Please provide FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY (or GOOGLE_APPLICATION_CREDENTIALS) in backend/.env.'
  );
}

export function getFirebaseAuth(): admin.auth.Auth {
  return getFirebaseAdmin().auth();
}
