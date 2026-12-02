import { prisma } from '@/lib/db'
import { classify, looksAutomated, type Attribution } from '@/lib/analytics'
import { ipOf, rateLimited } from '@/lib/rateLimit'

// Collector for components/Analytics.tsx beacons. Drops bots (they're logged
// separately in proxy.ts) and signed-in staff (admin cookie), clips every field.
const TYPES = new Set(['pageview', 'click', 'engage', 'compare'])
const s = (v: unknown, max = 300) => (typeof v === 'string' ? v.slice(0, max) : '')
const n = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : null)

export async function POST(req: Request) {
  const ua = req.headers.get('user-agent')
  if (looksAutomated(ua) || /(^|;\s*)airgo_admin=/.test(req.headers.get('cookie') ?? '')) return new Response(null, { status: 204 })
  // flood guard: a real visitor sends a few events a minute; drop anything far beyond that
  const ip = ipOf(req.headers)
  if (ip && rateLimited(`t:${ip}`, 120, 60_000)) return new Response(null, { status: 429 })
  const text = await req.text()
  if (text.length > 4000) return new Response(null, { status: 413 })
  let b: Record<string, unknown>
  try { b = JSON.parse(text) } catch { return new Response(null, { status: 400 }) }
  const type = s(b.type, 20), vid = s(b.vid, 64), sid = s(b.sid, 64), path = s(b.path)
  if (!TYPES.has(type) || !vid || !sid || !path.startsWith('/')) return new Response(null, { status: 400 })

  const raw = (b.attr && typeof b.attr === 'object' ? b.attr : {}) as Record<string, unknown>
  const attr: Attribution = {
    ref: s(raw.ref, 200), utm_source: s(raw.utm_source, 200), utm_medium: s(raw.utm_medium, 200), utm_campaign: s(raw.utm_campaign, 200),
    fbclid: s(raw.fbclid, 10), gclid: s(raw.gclid, 10), landing: s(raw.landing),
  }
  const { channel, source } = classify(attr)
  await prisma.analyticsEvent.create({
    data: {
      type, visitorId: vid, sessionId: sid, path,
      target: s(b.target, 120), href: s(b.href),
      channel, source, referrer: attr.ref ?? '', utmSource: attr.utm_source ?? '', utmMedium: attr.utm_medium ?? '', utmCampaign: attr.utm_campaign ?? '',
      landing: attr.landing ?? '',
      device: /Mobi|Android|iPhone|iPad/i.test(ua ?? '') ? 'mobile' : 'desktop',
      country: s(req.headers.get('x-vercel-ip-country'), 2),
      seconds: type === 'engage' ? n(b.seconds, 3600) : null,
      scroll: type === 'engage' ? n(b.scroll, 100) : null,
    },
  })
  return new Response(null, { status: 204 })
}
