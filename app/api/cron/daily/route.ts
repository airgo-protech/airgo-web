import { prisma } from '@/lib/db'

// Daily housekeeping, run by Vercel Cron (vercel.json) at 02:00 Bangkok:
// 1. roll the last 7 days of AnalyticsEvent up into AnalyticsDaily (idempotent),
// 2. delete raw analytics / bot hits older than ANALYTICS_RETENTION_DAYS (180),
// 3. delete expired admin sessions and old failed-login records.
// Vercel sends `Authorization: Bearer $CRON_SECRET`; without CRON_SECRET set the route is closed.
export const maxDuration = 60

const DAY = `(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Bangkok')::date`
const TODAY = `(now() AT TIME ZONE 'Asia/Bangkok')::date`
const CONTACT = `(type = 'lead' OR (type = 'click' AND target ~* '^(line|call)'))`

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Unauthorized', { status: 401 })
  const keepDays = Math.max(91, parseInt(process.env.ANALYTICS_RETENTION_DAYS ?? '180', 10) || 180)
  const cutoff = new Date(Date.now() - keepDays * 86400_000)

  const rolled = await prisma.$executeRawUnsafe(`
    INSERT INTO "AnalyticsDaily" (date, channel, source, visitors, sessions, pageviews, contacts, leads)
    SELECT ${DAY}, channel, source,
      COUNT(DISTINCT "visitorId") FILTER (WHERE type = 'pageview'), COUNT(DISTINCT "sessionId"), COUNT(*) FILTER (WHERE type = 'pageview'),
      COUNT(DISTINCT "sessionId") FILTER (WHERE ${CONTACT}), COUNT(*) FILTER (WHERE type = 'lead')
    FROM "AnalyticsEvent"
    WHERE "createdAt" >= now() - interval '9 days' AND ${DAY} >= ${TODAY} - 7 AND ${DAY} < ${TODAY}
    GROUP BY 1, 2, 3
    ON CONFLICT (date, channel, source) DO UPDATE SET visitors = EXCLUDED.visitors, sessions = EXCLUDED.sessions,
      pageviews = EXCLUDED.pageviews, contacts = EXCLUDED.contacts, leads = EXCLUDED.leads`)

  const [events, bots, sessions, attempts] = await prisma.$transaction([
    prisma.analyticsEvent.deleteMany({ where: { createdAt: { lt: cutoff } } }),
    prisma.botHit.deleteMany({ where: { createdAt: { lt: cutoff } } }),
    prisma.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } }),
    prisma.adminLoginAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 86400_000) } } }),
  ])
  return Response.json({ rolledUpRows: rolled, deleted: { events: events.count, botHits: bots.count, sessions: sessions.count, loginAttempts: attempts.count } })
}
