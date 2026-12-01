import { PrismaClient } from '@/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { attachDatabasePool } from '@vercel/functions'
import { Pool } from 'pg'

// Neon Lakebase Postgres in production, plain Postgres locally — same driver for both.
// On Vercel (Fluid compute) node-postgres with a shared pool is Neon's recommended
// setup; attachDatabasePool closes idle clients before an instance is suspended.
// DATABASE_URL is Neon's pooled endpoint; migrations use DATABASE_URL_UNPOOLED (prisma.config.ts).
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

function createClient() {
  // Neon's URLs say sslmode=require, which pg already treats as verify-full;
  // spell that out so pg doesn't warn about the semantics changing in pg v9.
  const connectionString = process.env.DATABASE_URL!.replace(/sslmode=(require|prefer|verify-ca)\b/, 'sslmode=verify-full')
  const pool = new Pool({ connectionString })
  attachDatabasePool(pool)
  return new PrismaClient({ adapter: new PrismaPg(pool) })
}

export const prisma = globalForPrisma.prisma ?? createClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
