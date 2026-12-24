import { PrismaClient } from '@/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { attachDatabasePool } from '@vercel/functions'
import { Pool } from 'pg'

// Neon Lakebase Postgres in production, plain Postgres locally — same driver for both.
// On Vercel (Fluid compute) node-postgres with a shared pool is Neon's recommended
// setup; attachDatabasePool closes idle clients before an instance is suspended.
// DATABASE_URL is Neon's pooled endpoint; migrations use DATABASE_URL_UNPOOLED (prisma.config.ts).
const globalForPrisma = globalThis as unknown as { prisma: ReturnType<typeof createClient> | undefined; prismaClass: typeof PrismaClient | undefined }

function createClient() {
  // Neon's URLs say sslmode=require, which pg already treats as verify-full;
  // spell that out so pg doesn't warn about the semantics changing in pg v9.
  const connectionString = process.env.DATABASE_URL!.replace(/sslmode=(require|prefer|verify-ca)\b/, 'sslmode=verify-full')
  const pool = new Pool({ connectionString })
  attachDatabasePool(pool)
  return new PrismaClient({
    adapter: new PrismaPg(pool),
    // Our cost, the list price and the competitors' prices are never loaded unless a query selects them
    // by name (only /admin/prices does), so no public page can pass them on by accident.
    omit: { productSpec: { costEncrypted: true, refListPrice: true, refHomepro: true, refModernair: true } },
  })
}

// `next dev` keeps one client across hot reloads. After `prisma generate` the class
// is a new one, and the cached client would not know the new fields: replace it.
const cached = globalForPrisma.prismaClass === PrismaClient ? globalForPrisma.prisma : undefined
export const prisma = cached ?? createClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
  globalForPrisma.prismaClass = PrismaClient
}
