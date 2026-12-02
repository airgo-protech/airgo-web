import Link from 'next/link'
import { Prisma } from '@/generated/prisma/client'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { CHANNEL_LABELS, PURPOSE_LABELS } from '@/lib/analytics'
import { DailyChart } from './DailyChart'

export const metadata = { title: 'สถิติเว็บ' }

const RANGES = [7, 30, 90] as const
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
  const d = RANGES.find((r) => String(r) === sp.d) ?? 30
  const only = typeof sp.ch === 'string' && sp.ch in CHANNEL_LABELS ? sp.ch : ''
  const since = new Date(Date.now() - d * 86400_000)
  const W = Prisma.sql`"createdAt" >= ${since}`

  const [kpi, daily, channels, aiSources, aiPages, pages, clicks, campaigns, sessions, bots, botDaily, botPages, leads] = await Promise.all([
    prisma.$queryRaw<Row[]>`SELECT COUNT(DISTINCT "visitorId") FILTER (WHERE type='pageview') visitors, COUNT(DISTINCT "sessionId") sessions,
      COUNT(*) FILTER (WHERE type='pageview') pageviews, COUNT(*) FILTER (WHERE type='click' AND target ~* '^line') line, COUNT(*) FILTER (WHERE type='click' AND target ~* '^call') calls,
      COUNT(*) FILTER (WHERE type='lead') leads, COUNT(DISTINCT "sessionId") FILTER (WHERE ${CONTACT}) contacted, COUNT(DISTINCT "sessionId") FILTER (WHERE channel='ai') ai
      FROM "AnalyticsEvent" WHERE ${W}`,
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
    prisma.$queryRaw<Row[]>`SELECT ${DAY} d, bot, COUNT(*) hits FROM "BotHit" WHERE "createdAt" >= ${new Date(Date.now() - 14 * 86400_000)} GROUP BY 1, 2`,
    prisma.$queryRaw<Row[]>`SELECT path, COUNT(*) hits, string_agg(DISTINCT bot, ', ') bots FROM "BotHit" WHERE ${W} GROUP BY 1 ORDER BY 2 DESC LIMIT 15`,
    prisma.$queryRaw<Row[]>`SELECT e."sessionId" sid, e."createdAt" at, e.channel, e.source, e."utmCampaign" campaign, e.path, l.name, l.kind
      FROM "AnalyticsEvent" e LEFT JOIN "Lead" l ON e.href = 'lead:' || l.id WHERE e."createdAt" >= ${since} AND e.type='lead' ORDER BY e.id DESC LIMIT 15`,
  ])

  const k = kpi[0] ?? {}
  const sessionsTotal = num(k.sessions)
  // daily series with empty days filled in (Bangkok dates)
  const byDay = new Map(daily.map((r) => [new Date(r.d as Date).toISOString().slice(0, 10), r]))
  const days = Array.from({ length: d }, (_, i) => {
    const date = new Date(Date.now() - (d - 1 - i) * 86400_000).toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' })
    const r = byDay.get(date)
    return { date, ai: num(r?.ai), other: num(r?.other) }
  })
  // bot heat table: last 14 days × bots seen in range
  const botNames = bots.map((b) => String(b.bot)).slice(0, 10)
  const heat = new Map(botDaily.map((r) => [`${new Date(r.d as Date).toISOString().slice(0, 10)}|${r.bot}`, num(r.hits)]))
  const heatDays = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 86400_000).toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' }))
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
          <p className="mt-1 text-sm text-muted">ไม่นับบอทและผู้ดูแลที่ล็อกอินอยู่ · เวลาไทย</p>
        </div>
        <nav className="flex gap-1" aria-label="ช่วงเวลา">
          {RANGES.map((r) => (
            <Link key={r} href={`/admin/analytics?d=${r}`} aria-current={r === d ? 'page' : undefined}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${r === d ? 'border-brand bg-brand text-white' : 'border-rule bg-white text-ink hover:border-brand'}`}>{r} วัน</Link>
          ))}
        </nav>
      </div>

      {/* KPI tiles */}
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {[
          ['ผู้เข้าชม', fmt(num(k.visitors)), `${fmt(sessionsTotal)} ครั้งที่เข้า`],
          ['หน้าที่เปิด', fmt(num(k.pageviews)), sessionsTotal ? `${(num(k.pageviews) / sessionsTotal).toFixed(1)} หน้า/ครั้ง` : ''],
          ['มาจาก AI search', fmt(num(k.ai)), `${pct(num(k.ai), sessionsTotal)} ของการเข้าชม`],
          ['กด LINE / โทร', `${fmt(num(k.line))} / ${fmt(num(k.calls))}`, 'ครั้ง'],
          ['ส่งฟอร์มขอราคา', fmt(num(k.leads)), 'leads'],
          ['อัตราการติดต่อ', pct(num(k.contacted), sessionsTotal), `${fmt(num(k.contacted))} ครั้งที่เข้า มีการติดต่อ`],
        ].map(([label, value, sub]) => (
          <div key={label} className={card}>
            <p className="text-xs text-muted">{label}</p>
            <p className="mt-1 text-2xl font-bold text-heading tabular-nums">{value}</p>
            {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
          </div>
        ))}
      </div>

      {/* daily visitors */}
      <section className={`${card} mt-4`}>
        <h2 className="font-semibold text-heading">ผู้เข้าชมรายวัน</h2>
        <DailyChart days={days} />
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
