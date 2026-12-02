import Link from 'next/link'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { endOfBkkToday, LEAD_KINDS, LEAD_STATUSES, leadOrigin, OPEN_STATUSES, statusColor } from '@/lib/leads'

export const metadata = { title: 'ภาพรวม' }

export default async function Dashboard() {
  await requireAdmin()
  const now = Date.now()
  const d7 = new Date(now - 7 * 86400_000), d30 = new Date(now - 30 * 86400_000)
  const [newCount, due, week, month, byKind, recent, products, projects] = await Promise.all([
    prisma.lead.count({ where: { status: 'new' } }),
    prisma.lead.count({ where: { followUpAt: { lt: endOfBkkToday() }, status: { in: [...OPEN_STATUSES] } } }),
    prisma.lead.count({ where: { createdAt: { gte: d7 } } }),
    prisma.lead.findMany({ where: { createdAt: { gte: d30 } }, select: { channel: true, source: true, gclid: true, fbclid: true, utmSource: true, utmMedium: true } }),
    prisma.lead.groupBy({ by: ['kind'], where: { createdAt: { gte: d30 } }, _count: true }),
    prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 6 }),
    prisma.product.count({ where: { hidden: false } }),
    prisma.project.count(),
  ])
  const bySource = Object.entries(month.reduce<Record<string, number>>((a, l) => { const s = leadOrigin(l); a[s] = (a[s] ?? 0) + 1; return a }, {})).sort((a, b) => b[1] - a[1])
  const card = 'rounded-2xl border border-rule bg-white p-5'
  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-heading">ภาพรวม</h1>
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-brand/50 bg-brand-soft px-4 py-3 text-sm">
        <span className="mr-1 text-ink">แก้ไขเนื้อหาได้จากหน้าเว็บโดยตรง (กด ✎ / +):</span>
        {[['/products', 'สินค้า & ราคา'], ['/brands', 'แบรนด์'], ['/projects', 'ผลงาน']].map(([h, l]) => (
          <Link key={h} href={h} className="rounded-full bg-white px-3 py-1 font-semibold text-brand ring-1 ring-brand/30 hover:bg-brand hover:text-white">{l} →</Link>
        ))}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Link href="/admin/leads?status=new" className={`${card} hover:border-brand`}><p className="text-sm text-muted">ลูกค้าใหม่รอติดต่อ</p><p className="mt-1 text-3xl font-bold text-brand">{newCount}</p></Link>
        <Link href="/admin/leads?due=1" className={`${card} hover:border-brand`}><p className="text-sm text-muted">ต้องติดตามวันนี้</p><p className={`mt-1 text-3xl font-bold ${due ? 'text-brand' : 'text-heading'}`}>{due}</p></Link>
        <div className={card}><p className="text-sm text-muted">Leads 7 วันล่าสุด</p><p className="mt-1 text-3xl font-bold text-heading">{week}</p></div>
        <div className={card}><p className="text-sm text-muted">Leads 30 วันล่าสุด</p><p className="mt-1 text-3xl font-bold text-heading">{month.length}</p></div>
        <div className={card}><p className="text-sm text-muted">สินค้า / ผลงานบนเว็บ</p><p className="mt-1 text-3xl font-bold text-heading">{products} / {projects}</p></div>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className={card}>
          <h2 className="font-semibold text-heading">ที่มาของลูกค้า (30 วัน)</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {bySource.length === 0 && <li className="text-muted">ยังไม่มีข้อมูล</li>}
            {bySource.map(([s, n]) => (
              <li key={s} className="grid grid-cols-[140px_1fr_32px] items-center gap-3"><span className="truncate">{s}</span><span className="h-2 rounded-full bg-brand" style={{ width: `${(n / month.length) * 100}%` }} /><span className="text-right font-semibold">{n}</span></li>
            ))}
          </ul>
        </div>
        <div className={card}>
          <h2 className="font-semibold text-heading">ประเภทงาน (30 วัน)</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {Object.entries(LEAD_KINDS).map(([k, v]) => <li key={k} className="flex justify-between"><span>{v}</span><b>{byKind.find((b) => b.kind === k)?._count ?? 0}</b></li>)}
          </ul>
        </div>
      </div>
      <div className={`${card} mt-4`}>
        <div className="flex items-center justify-between"><h2 className="font-semibold text-heading">ลูกค้าล่าสุด</h2><Link href="/admin/leads" className="text-sm text-brand">ดูทั้งหมด →</Link></div>
        <ul className="mt-3 divide-y divide-rule text-sm">
          {recent.length === 0 && <li className="py-3 text-muted">ยังไม่มีลูกค้าส่งฟอร์ม</li>}
          {recent.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span><b>{l.name}</b> · {l.phone} · <span className="text-muted">{LEAD_KINDS[l.kind]}</span></span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusColor[l.status] ?? statusColor.new}`}>{LEAD_STATUSES[l.status as keyof typeof LEAD_STATUSES] ?? l.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
