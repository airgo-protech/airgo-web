import Link from 'next/link'
import { Prisma } from '@/generated/prisma/client'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { CHANNEL_LABELS, PURPOSE_LABELS } from '@/lib/analytics'
import { DailyChart } from './DailyChart'

export const metadata = { title: 'สถิติเว็บ' }

const DAY_MS = 86400_000
// www.airgoprotech.com moved to this site at this moment (its HTTPS certificates were issued at 21:10:45). Everything before it was the test site,
// so it is left out of this page (the records themselves are kept).
const LAUNCH = new Date('2026-12-24T21:10:00+07:00')
const LAUNCH_NEXT_DAY = '2026-12-25' // first whole day, for the per-day summaries
const sinceLaunch = (t: number) => new Date(Math.max(t, LAUNCH.getTime()))
const RANGES = { today: 'วันนี้', yesterday: 'เมื่อวาน', 7: '7 วัน', 30: '30 วัน', 90: '90 วัน' } as const
type Range = keyof typeof RANGES

/** The period shown, the one it is compared with, and what to call that one. Days start at midnight in Bangkok. */
function period(d: Range) {
  const now = Date.now()
  const midnight = Math.floor((now + 7 * 3600_000) / DAY_MS) * DAY_MS - 7 * 3600_000
  const at = (since: number, until: number, prevSince: number, prevUntil: number, versus: string) =>
    ({ since: sinceLaunch(since), until: new Date(until), prevSince: new Date(prevSince), prevUntil: new Date(prevUntil), versus,
      comparable: prevSince >= LAUNCH.getTime() }) // the earlier period must lie wholly after the launch
  // today is still running: compare with yesterday up to the same time
  if (d === 'today') return at(midnight, midnight + DAY_MS, midnight - DAY_MS, now - DAY_MS, 'เมื่อวานเวลาเดียวกัน')
  if (d === 'yesterday') return at(midnight - DAY_MS, midnight, midnight - 2 * DAY_MS, midnight - DAY_MS, 'วันก่อนหน้า')
  const span = Number(d) * DAY_MS
  return at(now - span, now + DAY_MS, now - 2 * span, now - span, `${d} วันก่อน`)
}
const DAY = Prisma.sql`(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Bangkok')::date`
const CONTACT = Prisma.sql`(type = 'lead' OR (type = 'click' AND target ~* '^(line|call)'))`
const num = (v: unknown) => Number(v ?? 0)
const fmt = (n: number) => n.toLocaleString('th-TH')
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : '–')
const day = (d: Date | string) => new Date(d).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', timeZone: 'Asia/Bangkok' })
const time = (d: Date | string) => new Date(d).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' })
/** decode a stored path for display; malformed escapes are shown as-is */
const dec = (v: string) => { try { return decodeURI(v) } catch { return v } }
const ch = (c: string) => CHANNEL_LABELS[c] ?? (c || '–')

type Row = Record<string, unknown>

export default async function AnalyticsPage({ searchParams }: PageProps<'/admin/analytics'>) {
  await requireAdmin()
  const sp = await searchParams
  const d = (typeof sp.d === 'string' && Object.hasOwn(RANGES, sp.d) ? sp.d : '30') as Range
  const only = typeof sp.ch === 'string' && sp.ch in CHANNEL_LABELS ? sp.ch : ''
  const { since, until, prevSince, prevUntil, versus, comparable } = period(d)
  const W = Prisma.sql`"createdAt" >= ${since} AND "createdAt" < ${until}`
  const kpiSql = (where: Prisma.Sql) => prisma.$queryRaw<Row[]>`SELECT COUNT(DISTINCT "visitorId") FILTER (WHERE type='pageview') visitors, COUNT(DISTINCT "sessionId") sessions,
      COUNT(*) FILTER (WHERE type='pageview') pageviews, COUNT(*) FILTER (WHERE type='click' AND target ~* '^line') line, COUNT(*) FILTER (WHERE type='click' AND target ~* '^call') calls,
      COUNT(*) FILTER (WHERE type='lead') leads, COUNT(DISTINCT "sessionId") FILTER (WHERE ${CONTACT}) contacted, COUNT(DISTINCT "sessionId") FILTER (WHERE channel='ai') ai
      FROM "AnalyticsEvent" WHERE ${where}`

  const [prevKpi, funnel, productRows, monthly] = await Promise.all([
    kpiSql(Prisma.sql`"createdAt" >= ${prevSince} AND "createdAt" < ${prevUntil}`),
    // sales funnel per channel, from the leads themselves (status set by the team in Leads)
    prisma.$queryRaw<Row[]>`SELECT channel, COUNT(*) leads, COUNT(*) FILTER (WHERE status <> 'new') worked, COUNT(*) FILTER (WHERE status IN ('quoted','won')) quoted,
      COUNT(*) FILTER (WHERE status = 'won') won, COALESCE(SUM("dealValue") FILTER (WHERE status = 'won'), 0) revenue
      FROM "Lead" WHERE ${W} GROUP BY 1 ORDER BY 2 DESC`,
    // products (old address /products/<slug>, now /products/<brand>/<model>/...): page views, times added to a comparison, quote requests
    prisma.$queryRaw<Row[]>`WITH v AS (SELECT CASE WHEN b = '' THEN a WHEN EXISTS (SELECT 1 FROM "Product" WHERE slug = a || '-' || b) THEN a || '-' || b ELSE b END slug, COUNT(*) pv, COUNT(DISTINCT "visitorId") visitors
        FROM (SELECT "visitorId", split_part(t, '/', 1) a, split_part(t, '/', 2) b FROM (SELECT "visitorId", regexp_replace(path, '^(/en)?/products/', '') t
          FROM "AnalyticsEvent" WHERE ${W} AND type='pageview' AND path ~ '^(/en)?/products/[^/]') x) y GROUP BY 1),
      c AS (SELECT target slug, COUNT(*) compares FROM "AnalyticsEvent" WHERE ${W} AND type='compare' GROUP BY 1),
      l AS (SELECT "productSlug" slug, COUNT(*) leads FROM "Lead" WHERE ${W} AND "productSlug" <> '' GROUP BY 1)
      SELECT slug, p."nameTh" name, p.model, COALESCE(v.pv, 0) pv, COALESCE(v.visitors, 0) visitors, COALESCE(c.compares, 0) compares, COALESCE(l.leads, 0) leads
      FROM v FULL JOIN c USING (slug) FULL JOIN l USING (slug) LEFT JOIN "Product" p USING (slug)
      ORDER BY 4 DESC, 6 DESC, 7 DESC LIMIT 20`,
    // long-term trend from the daily rollup (kept after raw events are deleted) + won deals
    prisma.$queryRaw<Row[]>`WITH a AS (SELECT date_trunc('month', date)::date m, SUM(sessions) sessions, SUM(pageviews) pv, SUM(contacts) contacts, SUM(leads) leads
        FROM "AnalyticsDaily" WHERE date >= (date_trunc('month', now()) - interval '11 months') AND date >= ${LAUNCH_NEXT_DAY}::date GROUP BY 1),
      w AS (SELECT date_trunc('month', ("wonAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Bangkok')::date m, COUNT(*) won, COALESCE(SUM("dealValue"), 0) revenue
        FROM "Lead" WHERE status = 'won' AND "wonAt" >= (date_trunc('month', now()) - interval '11 months') AND "wonAt" >= ${LAUNCH} GROUP BY 1)
      SELECT m, a.sessions, a.pv, a.contacts, a.leads, w.won, w.revenue FROM a FULL JOIN w USING (m) ORDER BY m DESC`,
  ])

  const [kpi, daily, channels, aiSources, aiPages, pages, clicks, campaigns, sessions, bots, botDaily, botPages, leads] = await Promise.all([
    kpiSql(W),
    prisma.$queryRaw<Row[]>`SELECT ${DAY} d, COUNT(DISTINCT "visitorId") FILTER (WHERE channel='ai') ai, COUNT(DISTINCT "visitorId") FILTER (WHERE channel<>'ai') other
      FROM "AnalyticsEvent" WHERE ${W} AND type='pageview' GROUP BY 1 ORDER BY 1`,
    prisma.$queryRaw<Row[]>`SELECT channel, COUNT(DISTINCT "sessionId") sessions, COUNT(*) FILTER (WHERE type='pageview') pv,
      COUNT(DISTINCT "sessionId") FILTER (WHERE ${CONTACT}) contacted, COUNT(*) FILTER (WHERE type='lead') leads
      FROM "AnalyticsEvent" WHERE ${W} GROUP BY 1 ORDER BY 2 DESC`,
    prisma.$queryRaw<Row[]>`SELECT source, COUNT(DISTINCT "sessionId") sessions, COUNT(*) FILTER (WHERE type='pageview') pv, COUNT(DISTINCT "sessionId") FILTER (WHERE ${CONTACT}) contacted
      FROM "AnalyticsEvent" WHERE ${W} AND channel='ai' GROUP BY 1 ORDER BY 2 DESC`,
    prisma.$queryRaw<Row[]>`SELECT path, COUNT(*) pv, COUNT(DISTINCT "sessionId") sessions, COUNT(*) FILTER (WHERE path = landing) landings
      FROM "AnalyticsEvent" WHERE ${W} AND channel='ai' AND type='pageview' GROUP BY 1 ORDER BY 2 DESC LIMIT 15`,
    prisma.$queryRaw<Row[]>`SELECT path, COUNT(*) FILTER (WHERE type='pageview') pv, COUNT(DISTINCT "visitorId") FILTER (WHERE type='pageview') visitors,
      ROUND(AVG(seconds) FILTER (WHERE type='engage')) secs, ROUND(AVG(scroll) FILTER (WHERE type='engage')) scroll
      FROM "AnalyticsEvent" WHERE ${W} GROUP BY 1 HAVING COUNT(*) FILTER (WHERE type='pageview') > 0 ORDER BY 2 DESC LIMIT 20`,
    prisma.$queryRaw<Row[]>`SELECT target, href, COUNT(*) n, COUNT(DISTINCT "sessionId") sessions, mode() WITHIN GROUP (ORDER BY path) page
      FROM "AnalyticsEvent" WHERE ${W} AND type='click' GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 30`,
    prisma.$queryRaw<Row[]>`SELECT source, "utmMedium" medium, "utmCampaign" campaign, COUNT(DISTINCT "sessionId") sessions, COUNT(*) FILTER (WHERE type='pageview') pv,
      COUNT(DISTINCT "sessionId") FILTER (WHERE ${CONTACT}) contacted, COUNT(*) FILTER (WHERE type='lead') leads
      FROM "AnalyticsEvent" WHERE ${W} AND (channel='ads' OR "utmCampaign"<>'') GROUP BY 1, 2, 3 ORDER BY 4 DESC LIMIT 30`,
    prisma.$queryRaw<Row[]>`SELECT "sessionId" sid, MIN("createdAt") start, MAX(channel) channel, MAX(source) source, MAX(device) device, MAX("utmCampaign") campaign,
      COUNT(*) FILTER (WHERE type='pageview') pv, COUNT(*) FILTER (WHERE type='click') clicks, BOOL_OR(${CONTACT}) contacted,
      string_agg(path, ' → ' ORDER BY id) FILTER (WHERE type='pageview') journey
      FROM "AnalyticsEvent" WHERE ${W} ${only ? Prisma.sql`AND channel = ${only}` : Prisma.empty} GROUP BY 1 ORDER BY 2 DESC LIMIT 30`,
    prisma.$queryRaw<Row[]>`SELECT bot, company, purpose, COUNT(*) hits, COUNT(DISTINCT path) paths, MAX("createdAt") last, COUNT(DISTINCT ${DAY}) days
      FROM "BotHit" WHERE ${W} GROUP BY 1, 2, 3 ORDER BY 4 DESC`,
    prisma.$queryRaw<Row[]>`SELECT ${DAY} d, bot, COUNT(*) hits FROM "BotHit" WHERE "createdAt" >= ${sinceLaunch(Date.now() - 14 * DAY_MS)} GROUP BY 1, 2`,
    prisma.$queryRaw<Row[]>`SELECT path, COUNT(*) hits, string_agg(DISTINCT bot, ', ') bots FROM "BotHit" WHERE ${W} GROUP BY 1 ORDER BY 2 DESC LIMIT 15`,
    prisma.$queryRaw<Row[]>`SELECT e."sessionId" sid, e."createdAt" at, e.channel, e.source, e."utmCampaign" campaign, e.path, l.name, l.kind
      FROM "AnalyticsEvent" e LEFT JOIN "Lead" l ON e.href = 'lead:' || l.id WHERE e."createdAt" >= ${since} AND e."createdAt" < ${until} AND e.type='lead' ORDER BY e.id DESC LIMIT 15`,
  ])

  const k = kpi[0] ?? {}, pk = prevKpi[0] ?? {}
  const sessionsTotal = num(k.sessions)
  /** change vs the previous period of the same length */
  const delta = (cur: number, prev: number) => {
    if (!comparable) return null
    if (!prev) return cur ? { text: 'ใหม่', up: true } : null
    const ch = ((cur - prev) / prev) * 100
    return { text: `${ch >= 0 ? '▲' : '▼'} ${Math.abs(ch).toFixed(0)}%`, up: ch >= 0 }
  }
  const rate = (a: unknown, b: unknown) => (num(b) ? num(a) / num(b) : 0)
  // daily series with empty days filled in (Bangkok dates)
  const byDay = new Map(daily.map((r) => [new Date(r.d as Date).toISOString().slice(0, 10), r]))
  const launchDay = LAUNCH.toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' })
  const dayCount = Number(d) || 0 // no daily chart for a single day
  const days = Array.from({ length: dayCount }, (_, i) => {
    const date = new Date(Date.now() - (dayCount - 1 - i) * DAY_MS).toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' })
    const r = byDay.get(date)
    return { date, ai: num(r?.ai), other: num(r?.other) }
  }).filter((x) => x.date >= launchDay)
  // bot heat table: last 14 days × bots seen in range
  const botNames = bots.map((b) => String(b.bot)).slice(0, 10)
  const heat = new Map(botDaily.map((r) => [`${new Date(r.d as Date).toISOString().slice(0, 10)}|${r.bot}`, num(r.hits)]))
  const heatDays = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 86400_000).toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' })).filter((x) => x >= launchDay)
  const heatMax = Math.max(1, ...heat.values())

  const card = 'rounded-2xl border border-rule bg-white p-5'
  const th = 'px-2 py-2 text-left text-xs font-semibold text-muted'
  const td = 'px-2 py-2'
  const tdn = 'px-2 py-2 text-right tabular-nums'

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-heading">สถิติเว็บ</h1>
          <p className="mt-1 text-sm text-muted">ไม่นับบอทและผู้ดูแลที่ล็อกอินอยู่ · เวลาไทย · เริ่มนับตั้งแต่เปิดเว็บใหม่ {time(LAUNCH)} น.</p>
        </div>
        <nav className="flex flex-wrap gap-1" aria-label="ช่วงเวลา">
          {(['today', 'yesterday', 7, 30, 90] as const).map((r) => (
            <Link key={r} href={`/admin/analytics?d=${r}`} aria-current={String(r) === String(d) ? 'page' : undefined}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${String(r) === String(d) ? 'border-brand bg-brand text-white' : 'border-rule bg-white text-ink hover:border-brand'}`}>{RANGES[r]}</Link>
          ))}
        </nav>
      </div>

      {/* KPI tiles */}
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {([
          ['ผู้เข้าชม', fmt(num(k.visitors)), `${fmt(sessionsTotal)} ครั้งที่เข้า`, delta(num(k.visitors), num(pk.visitors))],
          ['หน้าที่เปิด', fmt(num(k.pageviews)), sessionsTotal ? `${(num(k.pageviews) / sessionsTotal).toFixed(1)} หน้า/ครั้ง` : '', delta(num(k.pageviews), num(pk.pageviews))],
          ['มาจาก AI search', fmt(num(k.ai)), `${pct(num(k.ai), sessionsTotal)} ของการเข้าชม`, delta(num(k.ai), num(pk.ai))],
          ['กด LINE / โทร', `${fmt(num(k.line))} / ${fmt(num(k.calls))}`, 'ครั้ง', delta(num(k.line) + num(k.calls), num(pk.line) + num(pk.calls))],
          ['ส่งฟอร์มขอราคา', fmt(num(k.leads)), 'leads', delta(num(k.leads), num(pk.leads))],
          ['อัตราการติดต่อ', pct(num(k.contacted), sessionsTotal), `${fmt(num(k.contacted))} ครั้งที่เข้า มีการติดต่อ`,
            num(pk.sessions) ? delta(rate(k.contacted, k.sessions), rate(pk.contacted, pk.sessions)) : null],
        ] as const).map(([label, value, sub, dl]) => (
          <div key={label} className={card}>
            <p className="text-xs text-muted">{label}</p>
            <p className="mt-1 text-2xl font-bold text-heading tabular-nums">{value}</p>
            {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
            {dl && <p className={`mt-1 text-xs font-semibold ${dl.up ? 'text-emerald-700' : 'text-brand'}`} title={`เทียบกับ ${versus}`}>{dl.text} <span className="font-normal text-muted">vs {versus}</span></p>}
          </div>
        ))}
      </div>

      {/* daily visitors */}
      {dayCount > 0 && (
        <section className={`${card} mt-4`}>
          <h2 className="font-semibold text-heading">ผู้เข้าชมรายวัน</h2>
          <DailyChart days={days} />
        </section>
      )}

      <section className={`${card} mt-4`}>
        <h2 className="font-semibold text-heading">จากฟอร์มถึงยอดขาย แยกตามช่องทาง</h2>
        <p className="mt-1 text-xs text-muted">นับ leads ที่เข้ามาในช่วงนี้ ตามสถานะที่ทีมขายอัปเดตในหน้า Leads · มูลค่าจากช่อง "มูลค่าดีล"</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-rule"><th className={th}>ช่องทาง</th><th className={`${th} text-right`}>ฟอร์ม</th><th className={`${th} text-right`}>ติดต่อแล้ว</th><th className={`${th} text-right`}>ส่งใบเสนอราคา</th><th className={`${th} text-right`}>ปิดการขาย</th><th className={`${th} text-right`}>ยอดขาย (บาท)</th></tr></thead>
            <tbody>
              {funnel.length === 0 && <tr><td colSpan={6} className="py-4 text-muted">ยังไม่มีฟอร์มในช่วงนี้</td></tr>}
              {funnel.map((r) => (
                <tr key={String(r.channel)} className="border-b border-rule/60">
                  <td className={`${td} font-medium text-heading`}>{r.channel ? ch(String(r.channel)) : 'ไม่ทราบ'}</td>
                  <td className={tdn}>{fmt(num(r.leads))}</td>
                  <td className={tdn}>{fmt(num(r.worked))} <span className="text-xs text-muted">({pct(num(r.worked), num(r.leads))})</span></td>
                  <td className={tdn}>{fmt(num(r.quoted))} <span className="text-xs text-muted">({pct(num(r.quoted), num(r.leads))})</span></td>
                  <td className={`${tdn} font-semibold text-heading`}>{fmt(num(r.won))} <span className="text-xs font-normal text-muted">({pct(num(r.won), num(r.leads))})</span></td>
                  <td className={tdn}>{num(r.revenue) ? fmt(num(r.revenue)) : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="font-semibold text-heading">สินค้าที่คนสนใจ</h2>
        <p className="mt-1 text-xs text-muted">เปิดดูหน้าสินค้า · ถูกเลือกเข้าหน้าเปรียบเทียบ · ส่งฟอร์มขอราคารุ่นนั้น</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-rule"><th className={th}>รุ่น</th><th className={`${th} text-right`}>เปิดดู</th><th className={`${th} text-right`}>คน</th><th className={`${th} text-right`}>เปรียบเทียบ</th><th className={`${th} text-right`}>ขอราคา</th></tr></thead>
            <tbody>
              {productRows.length === 0 && <tr><td colSpan={5} className="py-4 text-muted">ยังไม่มีข้อมูล</td></tr>}
              {productRows.map((r) => (
                <tr key={String(r.slug)} className="border-b border-rule/60">
                  <td className={td}><Link href={`/products/${r.slug}`} target="_blank" className="font-medium text-heading hover:text-brand">{r.name ? String(r.name) : String(r.slug)}</Link>{r.model ? <span className="ml-1 text-xs text-muted">{String(r.model)}</span> : null}</td>
                  <td className={tdn}>{fmt(num(r.pv))}</td><td className={tdn}>{fmt(num(r.visitors))}</td><td className={tdn}>{fmt(num(r.compares))}</td><td className={tdn}>{fmt(num(r.leads))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className="font-semibold text-heading">มาจากช่องทางไหน</h2>
          <table className="mt-3 w-full text-sm">
            <thead><tr className="border-b border-rule"><th className={th}>ช่องทาง</th><th className={`${th} text-right`}>ครั้งที่เข้า</th><th className={`${th} text-right`}>หน้า</th><th className={`${th} text-right`}>ติดต่อ</th><th className={`${th} text-right`}>ฟอร์ม</th></tr></thead>
            <tbody>
              {channels.length === 0 && <tr><td colSpan={5} className="py-4 text-muted">ยังไม่มีข้อมูล</td></tr>}
              {channels.map((r) => (
                <tr key={String(r.channel)} className="border-b border-rule/60">
                  <td className={td}><Link href={`/admin/analytics?d=${d}&ch=${r.channel}#sessions`} className="font-medium text-heading hover:text-brand">{ch(String(r.channel))}</Link></td>
                  <td className={tdn}>{fmt(num(r.sessions))}</td><td className={tdn}>{fmt(num(r.pv))}</td>
                  <td className={tdn}>{fmt(num(r.contacted))} <span className="text-xs text-muted">({pct(num(r.contacted), num(r.sessions))})</span></td><td className={tdn}>{fmt(num(r.leads))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={card}>
          <h2 className="font-semibold text-heading">คนที่มาจาก AI search</h2>
          <table className="mt-3 w-full text-sm">
            <thead><tr className="border-b border-rule"><th className={th}>AI</th><th className={`${th} text-right`}>ครั้งที่เข้า</th><th className={`${th} text-right`}>หน้า</th><th className={`${th} text-right`}>ติดต่อ</th></tr></thead>
            <tbody>
              {aiSources.length === 0 && <tr><td colSpan={4} className="py-4 text-muted">ยังไม่มีคนเข้ามาจาก ChatGPT, Gemini, Perplexity, Copilot หรือ Claude</td></tr>}
              {aiSources.map((r) => (
                <tr key={String(r.source)} className="border-b border-rule/60"><td className={`${td} font-medium capitalize text-heading`}>{String(r.source)}</td><td className={tdn}>{fmt(num(r.sessions))}</td><td className={tdn}>{fmt(num(r.pv))}</td><td className={tdn}>{fmt(num(r.contacted))}</td></tr>
              ))}
            </tbody>
          </table>
          <h3 className="mt-5 text-sm font-semibold text-heading">หน้าที่คนจาก AI เปิด</h3>
          <ul className="mt-2 grid gap-1 text-sm">
            {aiPages.length === 0 && <li className="text-muted">–</li>}
            {aiPages.map((r) => (
              <li key={String(r.path)} className="flex justify-between gap-3 border-b border-rule/60 py-1"><span className="truncate" title={String(r.path)}>{dec(String(r.path))}</span><span className="shrink-0 tabular-nums text-muted">{fmt(num(r.pv))} ครั้ง · เข้าหน้าแรก {fmt(num(r.landings))}</span></li>
            ))}
          </ul>
        </section>
      </div>

      {/* AI crawlers */}
      <section className={`${card} mt-4`}>
        <h2 className="font-semibold text-heading">บอท AI ที่เข้ามาเก็บข้อมูล</h2>
        <p className="mt-1 text-xs text-muted">นับจากเซิร์ฟเวอร์ทุกครั้งที่บอทเปิดหน้า รวม robots.txt, llms.txt และ sitemap.xml</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-rule"><th className={th}>บอท</th><th className={th}>บริษัท</th><th className={th}>เข้ามาเพื่อ</th><th className={`${th} text-right`}>ครั้ง</th><th className={`${th} text-right`}>หน้า</th><th className={`${th} text-right`}>วันที่มา</th><th className={`${th} text-right`}>ล่าสุด</th></tr></thead>
            <tbody>
              {bots.length === 0 && <tr><td colSpan={7} className="py-4 text-muted">ยังไม่มีบอทเข้ามาในช่วงนี้</td></tr>}
              {bots.map((r) => (
                <tr key={String(r.bot)} className="border-b border-rule/60">
                  <td className={`${td} font-medium text-heading`}>{String(r.bot)}</td><td className={td}>{String(r.company)}</td>
                  <td className={td}><span className={`rounded px-1.5 py-0.5 text-xs ${r.purpose === 'user' ? 'bg-brand-soft font-semibold text-brand' : 'bg-surface text-muted'}`}>{PURPOSE_LABELS[String(r.purpose)]}</span></td>
                  <td className={tdn}>{fmt(num(r.hits))}</td><td className={tdn}>{fmt(num(r.paths))}</td><td className={tdn}>{fmt(num(r.days))}</td><td className={`${tdn} text-muted`}>{time(r.last as Date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {botNames.length > 0 && (
          <>
            <h3 className="mt-5 text-sm font-semibold text-heading">บอทเข้ามาวันไหน (14 วันล่าสุด)</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="text-xs">
                <thead><tr><th className="sticky left-0 bg-white pr-3 text-left font-semibold text-muted">บอท</th>{heatDays.map((x) => <th key={x} className="w-10 px-0.5 pb-1 text-center font-normal text-muted">{day(x)}</th>)}</tr></thead>
                <tbody>
                  {botNames.map((b) => (
                    <tr key={b}>
                      <th scope="row" className="sticky left-0 bg-white py-0.5 pr-3 text-left font-medium text-heading">{b}</th>
                      {heatDays.map((x) => {
                        const v = heat.get(`${x}|${b}`) ?? 0
                        return <td key={x} className="px-0.5 py-0.5"><div title={`${b} · ${day(x)}: ${v} ครั้ง`} className={`grid h-7 place-items-center rounded tabular-nums ${v ? (v / heatMax > 0.5 ? 'text-white' : 'text-heading') : 'text-transparent'}`} style={{ background: v ? `color-mix(in oklab, #c0262c ${Math.round(20 + (v / heatMax) * 80)}%, #ffffff)` : '#f5f6f8' }}>{v || '·'}</div></td>
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <h3 className="mt-5 text-sm font-semibold text-heading">หน้าที่บอทอ่านบ่อย</h3>
        <ul className="mt-2 grid gap-1 text-sm md:grid-cols-2 md:gap-x-6">
          {botPages.length === 0 && <li className="text-muted">–</li>}
          {botPages.map((r) => <li key={String(r.path)} className="flex justify-between gap-3 border-b border-rule/60 py-1"><span className="truncate" title={String(r.bots)}>{dec(String(r.path))}</span><span className="shrink-0 tabular-nums text-muted">{fmt(num(r.hits))}</span></li>)}
        </ul>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={card}>
          <h2 className="font-semibold text-heading">ปุ่มและลิงก์ที่ถูกกด</h2>
          <div className="mt-3 max-h-[520px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white"><tr className="border-b border-rule"><th className={th}>ปุ่ม / ลิงก์</th><th className={th}>หน้าที่กดบ่อย</th><th className={`${th} text-right`}>ครั้ง</th></tr></thead>
              <tbody>
                {clicks.length === 0 && <tr><td colSpan={3} className="py-4 text-muted">ยังไม่มีข้อมูล</td></tr>}
                {clicks.map((r, i) => {
                  const contact = /^(line|call)/i.test(String(r.target))
                  return (
                    <tr key={i} className="border-b border-rule/60">
                      <td className={td}><span className={contact ? 'font-semibold text-brand' : 'text-heading'}>{String(r.target)}</span>{r.href ? <span className="block truncate text-xs text-muted">{dec(String(r.href))}</span> : null}</td>
                      <td className={`${td} text-xs text-muted`}>{dec(String(r.page))}</td>
                      <td className={tdn}>{fmt(num(r.n))}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className={card}>
          <h2 className="font-semibold text-heading">หน้ายอดนิยม</h2>
          <div className="mt-3 max-h-[520px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white"><tr className="border-b border-rule"><th className={th}>หน้า</th><th className={`${th} text-right`}>เปิด</th><th className={`${th} text-right`}>คน</th><th className={`${th} text-right`}>อยู่นาน</th><th className={`${th} text-right`}>เลื่อนอ่าน</th></tr></thead>
              <tbody>
                {pages.length === 0 && <tr><td colSpan={5} className="py-4 text-muted">ยังไม่มีข้อมูล</td></tr>}
                {pages.map((r) => (
                  <tr key={String(r.path)} className="border-b border-rule/60">
                    <td className={`${td} max-w-[220px] truncate`} title={String(r.path)}>{dec(String(r.path))}</td>
                    <td className={tdn}>{fmt(num(r.pv))}</td><td className={tdn}>{fmt(num(r.visitors))}</td>
                    <td className={tdn}>{r.secs != null ? `${num(r.secs)} วิ` : '–'}</td><td className={tdn}>{r.scroll != null ? `${num(r.scroll)}%` : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className={`${card} mt-4`}>
        <h2 className="font-semibold text-heading">แคมเปญโฆษณา (Facebook, ChatGPT, Google)</h2>
        <p className="mt-1 text-xs text-muted">ใส่ UTM ในลิงก์โฆษณา เช่น <code className="rounded bg-surface px-1">?utm_source=facebook&amp;utm_medium=paid_social&amp;utm_campaign=ชื่อแคมเปญ</code> · Facebook ส่ง fbclid มาเองอัตโนมัติ</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead><tr className="border-b border-rule"><th className={th}>แหล่ง</th><th className={th}>ประเภท</th><th className={th}>แคมเปญ</th><th className={`${th} text-right`}>ครั้งที่เข้า</th><th className={`${th} text-right`}>หน้า</th><th className={`${th} text-right`}>ติดต่อ</th><th className={`${th} text-right`}>ฟอร์ม</th></tr></thead>
            <tbody>
              {campaigns.length === 0 && <tr><td colSpan={7} className="py-4 text-muted">ยังไม่มีคลิกจากโฆษณา</td></tr>}
              {campaigns.map((r, i) => (
                <tr key={i} className="border-b border-rule/60">
                  <td className={`${td} font-medium text-heading`}>{String(r.source) || '–'}</td><td className={td}>{String(r.medium) || '–'}</td><td className={td}>{String(r.campaign) || '(ไม่ระบุ)'}</td>
                  <td className={tdn}>{fmt(num(r.sessions))}</td><td className={tdn}>{fmt(num(r.pv))}</td><td className={tdn}>{fmt(num(r.contacted))}</td><td className={tdn}>{fmt(num(r.leads))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="font-semibold text-heading">ลูกค้าที่ส่งฟอร์ม มาจากไหน</h2>
        <ul className="mt-3 divide-y divide-rule text-sm">
          {leads.length === 0 && <li className="py-3 text-muted">ยังไม่มีฟอร์มที่ส่งมาพร้อมข้อมูลการเข้าชม</li>}
          {leads.map((r) => (
            <li key={String(r.sid) + String(r.at)} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span><b className="text-heading">{String(r.name ?? 'ลูกค้า')}</b> <span className="text-muted">· {ch(String(r.channel))}{r.source ? ` (${r.source})` : ''}{r.campaign ? ` · ${r.campaign}` : ''}</span></span>
              <span className="flex items-center gap-3 text-xs text-muted">{time(r.at as Date)}<Link href={`/admin/analytics/s/${r.sid}`} className="font-semibold text-brand">ดูเส้นทาง →</Link></span>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${card} mt-4`}>
        <h2 className="font-semibold text-heading">รายเดือน (12 เดือนล่าสุด)</h2>
        <p className="mt-1 text-xs text-muted">สรุปทุกคืนจากข้อมูลดิบ จึงยังดูย้อนหลังได้หลังข้อมูลดิบเก่ากว่า 180 วันถูกลบ · เดือนปัจจุบันนับถึงเมื่อวาน · เริ่ม {day(LAUNCH_NEXT_DAY)}</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-rule"><th className={th}>เดือน</th><th className={`${th} text-right`}>ครั้งที่เข้า</th><th className={`${th} text-right`}>หน้า</th><th className={`${th} text-right`}>ติดต่อ</th><th className={`${th} text-right`}>ฟอร์ม</th><th className={`${th} text-right`}>ปิดการขาย</th><th className={`${th} text-right`}>ยอดขาย (บาท)</th></tr></thead>
            <tbody>
              {monthly.length === 0 && <tr><td colSpan={7} className="py-4 text-muted">ยังไม่มีข้อมูลสรุป (เริ่มสรุปคืนแรกหลังตั้ง CRON_SECRET)</td></tr>}
              {monthly.map((r) => (
                <tr key={String(r.m)} className="border-b border-rule/60">
                  <td className={`${td} font-medium text-heading`}>{new Date(r.m as Date).toLocaleDateString('th-TH', { month: 'short', year: 'numeric', timeZone: 'UTC' })}</td>
                  <td className={tdn}>{fmt(num(r.sessions))}</td><td className={tdn}>{fmt(num(r.pv))}</td><td className={tdn}>{fmt(num(r.contacts))}</td><td className={tdn}>{fmt(num(r.leads))}</td>
                  <td className={tdn}>{fmt(num(r.won))}</td><td className={tdn}>{num(r.revenue) ? fmt(num(r.revenue)) : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="sessions" className={`${card} mt-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-heading">การเข้าชมล่าสุด{only ? ` · ${ch(only)}` : ''}</h2>
          <div className="flex flex-wrap gap-1 text-xs">
            <Link href={`/admin/analytics?d=${d}#sessions`} className={`rounded border px-2 py-1 ${!only ? 'border-brand text-brand' : 'border-rule'}`}>ทั้งหมด</Link>
            {Object.entries(CHANNEL_LABELS).map(([c, l]) => <Link key={c} href={`/admin/analytics?d=${d}&ch=${c}#sessions`} className={`rounded border px-2 py-1 ${only === c ? 'border-brand text-brand' : 'border-rule'}`}>{l}</Link>)}
          </div>
        </div>
        <ul className="mt-3 divide-y divide-rule text-sm">
          {sessions.length === 0 && <li className="py-3 text-muted">ยังไม่มีข้อมูล</li>}
          {sessions.map((r) => (
            <li key={String(r.sid)} className="py-2.5">
              <Link href={`/admin/analytics/s/${r.sid}`} className="group block">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-xs text-muted">{time(r.start as Date)}</span>
                  <span className="font-medium text-heading group-hover:text-brand">{ch(String(r.channel))}{r.source ? ` · ${r.source}` : ''}</span>
                  {r.campaign ? <span className="rounded bg-surface px-1.5 text-xs">{String(r.campaign)}</span> : null}
                  <span className="text-xs text-muted">{r.device === 'mobile' ? 'มือถือ' : 'คอมพิวเตอร์'} · {fmt(num(r.pv))} หน้า · {fmt(num(r.clicks))} คลิก</span>
                  {r.contacted ? <span className="rounded bg-brand px-1.5 text-xs font-semibold text-white">ติดต่อแล้ว</span> : null}
                </div>
                <p className="mt-0.5 truncate text-xs text-muted">{dec(String(r.journey ?? ''))}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
