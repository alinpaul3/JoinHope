import app from './app';
import { env, validateStartupEnv } from './config/env';
import { prisma } from './config/prisma';

validateStartupEnv();

const server = app.listen(env.port, () => {
  console.log(
    `[JoinHope Backend] Server listening on http://localhost:${env.port} (${env.nodeEnv})`
  );
  console.log(
    `[JoinHope Backend] Allowed CORS origins: ${env.allowedOrigins.join(', ')}`
  );
});

const shutdown = async (signal: string) => {
  console.log(`[JoinHope Backend] Received ${signal}. Closing server gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });

  setTimeout(() => {
    console.error('[JoinHope Backend] Forced shutdown after timeout.');
    process.exit(1);
  }, 10000);
};

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});
process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});
