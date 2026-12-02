import Link from 'next/link'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { endOfBkkToday, LEAD_KINDS, LEAD_STATUSES, leadOrigin, OPEN_STATUSES, statusColor, toBkkInput } from '@/lib/leads'
import { inputCls, SubmitButton } from '@/components/admin/ui'
import { updateLead } from './actions'
import type { Prisma } from '@/generated/prisma/client'

export const metadata = { title: 'ลูกค้า (Leads)' }

const PER_PAGE = 50
type SP = { kind?: string; status?: string; q?: string; owner?: string; due?: string; page?: string }

export default async function LeadsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await requireAdmin()
  const sp = await searchParams
  const dueBefore = endOfBkkToday()
  const dueWhere: Prisma.LeadWhereInput = { followUpAt: { lt: dueBefore }, status: { in: [...OPEN_STATUSES] } }
  const where: Prisma.LeadWhereInput = {
    ...(sp.kind && sp.kind in LEAD_KINDS && { kind: sp.kind as keyof typeof LEAD_KINDS }),
    ...(sp.status && sp.status in LEAD_STATUSES && { status: sp.status }),
    ...(sp.owner === 'me' ? { assignedToId: me.id } : sp.owner === 'none' ? { assignedToId: null } : sp.owner ? { assignedToId: sp.owner } : {}),
    ...(sp.due === '1' && dueWhere),
    ...(sp.q && { OR: ['name', 'phone', 'company', 'lineId', 'email', 'message', 'note'].map((f) => ({ [f]: { contains: sp.q, mode: 'insensitive' } })) }),
  }
  const page = Math.max(1, parseInt(sp.page ?? '1', 10) || 1)
  const [total, leads, users, dueCount, mineDue] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where, orderBy: sp.due === '1' ? { followUpAt: 'asc' } : { createdAt: 'desc' }, skip: (page - 1) * PER_PAGE, take: PER_PAGE,
      include: { assignedTo: { select: { name: true } }, activities: { orderBy: { createdAt: 'desc' }, take: 30 } },
    }),
    prisma.adminUser.findMany({ where: { active: true }, orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    prisma.lead.count({ where: dueWhere }),
    prisma.lead.count({ where: { ...dueWhere, assignedToId: me.id } }),
  ])
  const pages = Math.max(1, Math.ceil(total / PER_PAGE))
  const qs = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ ...sp, ...extra }).filter(([, v]) => v) as [string, string][])
    const s = p.toString()
    return s ? `?${s}` : ''
  }
  const fmt = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' })
  const now = Date.now()

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-heading">ลูกค้า (Leads)</h1><p className="text-sm text-muted">{total.toLocaleString()} รายการ{pages > 1 && ` · หน้า ${page}/${pages}`}</p></div>
        <a href={`/admin/leads/export${qs({ page: undefined })}`} className="btn btn-ghost !py-2 text-sm">ดาวน์โหลด CSV</a>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/leads?due=1" className={`rounded-full border px-3 py-1.5 font-semibold ${sp.due === '1' && !sp.owner ? 'border-brand bg-brand text-white' : dueCount ? 'border-brand text-brand' : 'border-rule text-muted'}`}>ต้องติดตามวันนี้ ({dueCount})</Link>
        <Link href="/admin/leads?due=1&owner=me" className={`rounded-full border px-3 py-1.5 font-semibold ${sp.due === '1' && sp.owner === 'me' ? 'border-brand bg-brand text-white' : 'border-rule text-ink'}`}>ของฉันวันนี้ ({mineDue})</Link>
        <Link href="/admin/leads?owner=none&status=new" className="rounded-full border border-rule px-3 py-1.5 text-ink">ใหม่ ยังไม่มีคนรับ</Link>
        {(sp.due || sp.owner || sp.status || sp.kind || sp.q) && <Link href="/admin/leads" className="px-2 py-1.5 text-muted underline">ล้างตัวกรอง</Link>}
      </div>

      <form className="mt-3 grid gap-2 rounded-2xl border border-rule bg-white p-3 sm:grid-cols-[1fr_auto_auto_auto_auto]">
        {sp.due && <input type="hidden" name="due" value={sp.due} />}
        <input name="q" defaultValue={sp.q} placeholder="ค้นหา ชื่อ เบอร์ บริษัท LINE…" className={inputCls} />
        <select name="kind" defaultValue={sp.kind ?? ''} className={inputCls}><option value="">ทุกประเภท</option>{Object.entries(LEAD_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="status" defaultValue={sp.status ?? ''} className={inputCls}><option value="">ทุกสถานะ</option>{Object.entries(LEAD_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="owner" defaultValue={sp.owner ?? ''} className={inputCls}>
          <option value="">ทุกคนรับผิดชอบ</option><option value="me">ของฉัน</option><option value="none">ยังไม่มีคนรับ</option>
          {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <button className="btn btn-ghost !py-2 text-sm">กรอง</button>
      </form>

      <ul className="mt-5 grid gap-3">
        {leads.length === 0 && <li className="rounded-2xl border border-dashed border-rule p-10 text-center text-muted">ยังไม่มีลูกค้าในเงื่อนไขนี้</li>}
        {leads.map((l) => {
          const overdue = l.followUpAt && l.followUpAt.getTime() < now && (OPEN_STATUSES as readonly string[]).includes(l.status)
          return (
            <li key={l.id} className={`rounded-2xl border bg-white p-4 ${overdue ? 'border-brand' : 'border-rule'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusColor[l.status] ?? statusColor.new}`}>{LEAD_STATUSES[l.status as keyof typeof LEAD_STATUSES] ?? l.status}</span>
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium">{LEAD_KINDS[l.kind]}</span>
                    <span className="text-xs text-muted">{fmt.format(l.createdAt)}</span>
                    {l.assignedTo && <span className="text-xs text-muted">· ดูแลโดย <b className="text-ink">{l.assignedTo.name}</b></span>}
                    {l.followUpAt && <span className={`rounded px-1.5 text-[11px] font-semibold ${overdue ? 'bg-brand text-white' : 'bg-surface text-ink'}`}>นัด {fmt.format(l.followUpAt)}</span>}
                    {l.dealValue && <span className="text-xs font-semibold text-heading">฿{l.dealValue.toLocaleString()}</span>}
                  </p>
                  <p className="mt-1 text-lg font-semibold text-heading">{l.name}{l.company && <span className="font-normal text-muted"> · {l.company}</span>}</p>
                  <p className="text-sm">
                    <a href={`tel:${l.phone.replace(/[^0-9+]/g, '')}`} className="font-semibold text-brand">{l.phone}</a>
                    {l.lineId && <> · LINE {l.lineId}</>}{l.email && <> · {l.email}</>}{l.province && <> · {l.province}</>}
                  </p>
                </div>
                <p className="text-right text-xs text-muted">
                  ที่มา: <b className="text-ink">{leadOrigin(l)}</b>{l.utmCampaign && <><br />แคมเปญ: {l.utmCampaign}</>}<br />หน้าแรกที่เข้า: {l.landingPage || '–'}
                  {l.sessionId && <><br /><Link href={`/admin/analytics/s/${l.sessionId}`} className="font-semibold text-brand">ดูเส้นทางการเข้าชม →</Link></>}
                </p>
              </div>
              {(l.productSlug || l.btu || l.quantity) && (
                <p className="mt-2 text-sm">สนใจ: {l.productSlug && <Link href={`/products/${l.productSlug}`} target="_blank" className="text-brand underline">{l.productSlug}</Link>}{l.btu && ` · ${l.btu.toLocaleString()} BTU`}{l.quantity && ` · ${l.quantity} เครื่อง`}</p>
              )}
              {l.message && <p className="mt-2 whitespace-pre-line rounded-lg bg-surface p-3 text-sm">{l.message}</p>}
              <form action={updateLead.bind(null, l.id)} className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-xs text-muted">สถานะ<select name="status" defaultValue={l.status} className={inputCls}>{Object.entries(LEAD_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                <label className="text-xs text-muted">ผู้รับผิดชอบ
                  <select name="assignedToId" defaultValue={l.assignedToId ?? ''} className={inputCls}>
                    <option value="">– ยังไม่มี –</option>
                    {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                    {l.assignedToId && !users.some((u) => u.id === l.assignedToId) && <option value={l.assignedToId}>{l.assignedTo?.name ?? '(ปิดบัญชีแล้ว)'}</option>}
                  </select>
                </label>
                <label className="text-xs text-muted">นัดติดตามครั้งถัดไป<input type="datetime-local" name="followUpAt" defaultValue={toBkkInput(l.followUpAt)} className={inputCls} /></label>
                <label className="text-xs text-muted">มูลค่าดีล (บาท)<input name="dealValue" inputMode="numeric" defaultValue={l.dealValue ?? ''} placeholder="เช่น 45000" className={inputCls} /></label>
                <div className="grid gap-2 sm:col-span-2 sm:grid-cols-[1fr_auto] lg:col-span-4">
                  <input name="note" placeholder="เพิ่มบันทึกการติดตาม (เห็นเฉพาะทีม)" className={inputCls} />
                  <SubmitButton>บันทึก</SubmitButton>
                </div>
              </form>
              {l.activities.length > 0 && (
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-xs font-semibold text-muted">ประวัติ ({l.activities.length})</summary>
                  <ol className="mt-2 grid gap-1 border-l-2 border-rule pl-3">
                    {l.activities.map((a) => (
                      <li key={a.id}><span className="text-xs text-muted">{fmt.format(a.createdAt)}{a.userName && ` · ${a.userName}`}</span><br /><span className={a.kind === 'note' ? 'whitespace-pre-line text-ink' : 'text-muted'}>{a.text}</span></li>
                    ))}
                  </ol>
                </details>
              )}
            </li>
          )
        })}
      </ul>

      {pages > 1 && (
        <nav className="mt-5 flex items-center justify-center gap-2 text-sm" aria-label="หน้า">
          {page > 1 ? <Link href={`/admin/leads${qs({ page: String(page - 1) })}`} className="btn btn-ghost !py-1.5">← ก่อนหน้า</Link> : <span />}
          <span className="text-muted">หน้า {page} / {pages}</span>
          {page < pages && <Link href={`/admin/leads${qs({ page: String(page + 1) })}`} className="btn btn-ghost !py-1.5">ถัดไป →</Link>}
        </nav>
      )}
    </div>
  )
}
