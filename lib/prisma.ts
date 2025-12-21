import { PrismaClient } from '@prisma/client';

declare global {
  var prisma: PrismaClient | undefined;
}

// Prevent connection pool issues in serverless
const prismaClientSingleton = () => {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });
};

// Use global prisma instance or create new one
export const prisma = global.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

// Auto-disconnect in serverless to prevent prepared statement conflicts
if (process.env.VERCEL) {
  // Force connection pool to not reuse prepared statements
  prisma.$on('beforeExit' as never, async () => {
    await prisma.$disconnect();
  });
}










