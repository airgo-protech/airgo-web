import 'dotenv/config'
import { defineConfig } from 'prisma/config'

// Migrations need a direct (non-pooled) connection. The Vercel × Neon
// integration provides DATABASE_URL (pooled, used by the app at runtime) and
// DATABASE_URL_UNPOOLED (direct); locally only DATABASE_URL is set.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { seed: 'tsx prisma/seed.ts' },
  datasource: {
    url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || '',
    // only needed locally for `prisma migrate diff --from-migrations`
    ...(process.env.SHADOW_DATABASE_URL && { shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL }),
  },
})
