import dotenv from 'dotenv';

dotenv.config();

const parsePort = (value: string | undefined, fallback: number): number => {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const parseAllowedOrigins = (value: string | undefined): string[] => {
  const defaults = ['http://localhost:5173'];
  if (!value) return defaults;
  return value
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: parsePort(process.env.PORT, 5000),
  allowedOrigins: parseAllowedOrigins(process.env.FRONTEND_URL),
  databaseUrl: process.env.DATABASE_URL ?? '',
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID ?? '',
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL ?? '',
    privateKey: (process.env.FIREBASE_PRIVATE_KEY ?? '').replace(/\\n/g, '\n'),
    googleApplicationCredentials: process.env.GOOGLE_APPLICATION_CREDENTIALS ?? '',
  },
  ai: {
    geminiApiKey: process.env.GEMINI_API_KEY ?? '',
    geminiModel: process.env.GEMINI_MODEL ?? 'gemini-3.6-flash',
  },
} as const;

export function validateStartupEnv(): void {
  const warnings: string[] = [];

  if (!env.databaseUrl) {
    warnings.push('DATABASE_URL is not set. PostgreSQL queries will fail.');
  }

  const hasExplicitFirebase =
    Boolean(env.firebase.projectId) &&
    Boolean(env.firebase.clientEmail) &&
    Boolean(env.firebase.privateKey);
  const hasServiceAccountPath = Boolean(env.firebase.googleApplicationCredentials);

  if (!hasExplicitFirebase && !hasServiceAccountPath) {
    warnings.push(
      'Firebase Admin credentials are not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY (or GOOGLE_APPLICATION_CREDENTIALS).'
    );
  }

  if (!env.ai.geminiApiKey) {
    warnings.push(
      'GEMINI_API_KEY is not set. The JoinHope AI Assistant will report that the LLM service is unconfigured until a key is added to backend/.env.'
    );
  }

  for (const warning of warnings) {
    console.warn(`[JoinHope Config Warning] ${warning}`);
  }
}
