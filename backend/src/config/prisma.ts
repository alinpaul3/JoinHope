import { PrismaClient } from '@prisma/client';
import { env } from './env';

declare global {
  // eslint-disable-next-line no-var
  var __joinhopePrisma: PrismaClient | undefined;
}

export const prisma =
  global.__joinhopePrisma ??
  new PrismaClient({
    log: env.isProduction ? ['error', 'warn'] : ['error', 'warn'],
  });

if (!env.isProduction) {
  global.__joinhopePrisma = prisma;
}
