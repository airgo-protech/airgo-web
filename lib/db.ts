import { PrismaClient } from '@/generated/prisma/client'
import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaPg } from '@prisma/adapter-pg'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

const url = process.env.DATABASE_URL!
// Neon in production (Vercel), plain Postgres for local development.
const adapter = url.includes('neon.tech')
  ? new PrismaNeon({ connectionString: url })
  : new PrismaPg({ connectionString: url })

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
