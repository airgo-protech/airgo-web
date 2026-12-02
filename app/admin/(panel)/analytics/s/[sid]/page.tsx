import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { CHANNEL_LABELS } from '@/lib/analytics'
import { LEAD_KINDS } from '@/lib/leads'

export const metadata = { title: 'เส้นทางผู้เข้าชม' }

const time = (d: Date) => d.toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Bangkok' })
const dec = (v: string) => { try { return decodeURI(v) } catch { return v } }

// Every action of one visit (session), in order: the journey from the AI answer,
// ad or search result to the pages read, the buttons pressed and the contact.
export default async function SessionPage({ params }: PageProps<'/admin/analytics/s/[sid]'>) {
  await requireAdmin()
  const { sid } = await params
  const events = await prisma.analyticsEvent.findMany({ where: { sessionId: sid.slice(0, 64) }, orderBy: { id: 'asc' }, take: 500 })
  if (!events.length) notFound()
  const first = events[0]
  const [visits, leadIds] = [
    await prisma.analyticsEvent.findMany({ where: { visitorId: first.visitorId, NOT: { sessionId: sid } }, distinct: ['sessionId'], orderBy: { id: 'desc' }, take: 10, select: { sessionId: true, createdAt: true, channel: true, source: true } }),
    events.filter((e) => e.type === 'lead').map((e) => e.href.replace('lead:', '')),
  ]
  const leads = leadIds.length ? await prisma.lead.findMany({ where: { id: { in: leadIds } } }) : []
  const card = 'rounded-2xl border border-rule bg-white p-5'
  const fact = (label: string, value: string) => value ? <div><dt className="text-xs text-muted">{label}</dt><dd className="font-medium text-heading">{value}</dd></div> : null

  return (
    <div className="max-w-4xl">
      <Link href="/admin/analytics" className="text-sm text-muted hover:text-brand">← สถิติเว็บ</Link>
      <h1 className="mt-2 text-2xl font-bold text-heading">เส้นทางผู้เข้าชม</h1>
      <dl className={`${card} mt-4 grid grid-cols-2 gap-4 text-sm md:grid-cols-4`}>
        {fact('มาจาก', `${CHANNEL_LABELS[first.channel] ?? first.channel}${first.source ? ` · ${first.source}` : ''}`)}
        {fact('แคมเปญ', [first.utmSource, first.utmMedium, first.utmCampaign].filter(Boolean).join(' / '))}
        {fact('หน้าแรกที่เข้า', dec(first.landing))}
        {fact('อุปกรณ์', `${first.device === 'mobile' ? 'มือถือ' : 'คอมพิวเตอร์'}${first.country ? ` · ${first.country}` : ''}`)}
        {fact('เวลา', `${time(first.createdAt)} – ${time(events[events.length - 1].createdAt).split(' ').pop()}`)}
        {fact('เคยเข้ามาก่อนหน้า', visits.length ? `${visits.length} ครั้ง` : 'ครั้งแรก')}
      </dl>

      {leads.map((l) => (
        <div key={l.id} className="mt-4 rounded-2xl border-2 border-brand bg-brand-soft p-4 text-sm">
          <b className="text-brand">ส่งฟอร์มขอราคา</b> · {l.name} · {l.phone} · {LEAD_KINDS[l.kind as keyof typeof LEAD_KINDS] ?? l.kind}
          <Link href={`/admin/leads?q=${encodeURIComponent(l.phone)}`} className="ml-2 font-semibold text-brand">ดูใน Leads →</Link>
        </div>
      ))}

      <ol className={`${card} mt-4 grid gap-0 text-sm`}>
        {events.map((e) => {
          const contact = e.type === 'lead' || (e.type === 'click' && /^(line|call)/i.test(e.target))
          const what = e.type === 'pageview' ? <>เปิดหน้า <b className="text-heading">{dec(e.path)}</b></>
            : e.type === 'click' ? <>กด <b className={contact ? 'text-brand' : 'text-heading'}>{e.target}</b>{e.href && <span className="text-muted"> → {dec(e.href)}</span>}<span className="text-muted"> (ที่ {dec(e.path)})</span></>
            : e.type === 'engage' ? <span className="text-muted">อยู่ที่ {dec(e.path)} {e.seconds} วินาที · เลื่อนอ่าน {e.scroll ?? 0}%</span>
            : <b className="text-brand">ส่งฟอร์มขอราคา ({LEAD_KINDS[e.target as keyof typeof LEAD_KINDS] ?? e.target})</b>
          return (
            <li key={String(e.id)} className={`grid grid-cols-[6.5rem_1fr] gap-3 border-l-2 py-1.5 pl-3 ${contact ? 'border-brand' : e.type === 'pageview' ? 'border-heading/40' : 'border-rule'}`}>
              <span className="text-xs tabular-nums text-muted">{time(e.createdAt).split(' ').pop()}</span>
              <span className="min-w-0 break-words">{what}</span>
            </li>
          )
        })}
      </ol>

      {visits.length > 0 && (
        <section className={`${card} mt-4`}>
          <h2 className="font-semibold text-heading">การเข้าชมครั้งก่อนของคนเดียวกัน</h2>
          <ul className="mt-2 grid gap-1 text-sm">
            {visits.map((v) => <li key={v.sessionId}><Link href={`/admin/analytics/s/${v.sessionId}`} className="hover:text-brand">{time(v.createdAt)} · {CHANNEL_LABELS[v.channel] ?? v.channel}{v.source ? ` · ${v.source}` : ''}</Link></li>)}
          </ul>
        </section>
      )}
    </div>
  )
}
