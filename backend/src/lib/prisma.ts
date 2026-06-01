import { PrismaClient } from '@prisma/client';

// Singleton — luôn import từ đây để tránh cạn connection pool (pattern theo doanthanhnien).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV === 'development') globalForPrisma.prisma = prisma;

export default prisma;
