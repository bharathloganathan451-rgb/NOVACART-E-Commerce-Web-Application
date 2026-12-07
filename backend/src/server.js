import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';

async function startServer() {
  try {
    await prisma.$connect();
    console.log('Connected to PostgreSQL database via Prisma.');
  } catch (error) {
    console.error('Database connection failed on startup:', error.message);
    console.error('Verify DATABASE_URL in backend/.env and ensure PostgreSQL is running.');
  }

  const server = app.listen(env.port, () => {
    console.log(`NOVACART API server running on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
