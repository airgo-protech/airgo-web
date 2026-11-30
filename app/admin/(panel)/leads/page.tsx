import Link from 'next/link'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { LEAD_KINDS, LEAD_STATUSES, leadSource, statusColor } from '@/lib/leads'
import { inputCls, SubmitButton } from '@/components/admin/ui'
import { updateLead } from './actions'
import type { Prisma } from '@/generated/prisma/client'

export const metadata = { title: 'ลูกค้า (Leads)' }

type SP = { kind?: string; status?: string; q?: string }

export default async function LeadsPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin()
  const sp = await searchParams
  const where: Prisma.LeadWhereInput = {
    ...(sp.kind && sp.kind in LEAD_KINDS && { kind: sp.kind as keyof typeof LEAD_KINDS }),
    ...(sp.status && sp.status in LEAD_STATUSES && { status: sp.status }),
    ...(sp.q && { OR: ['name', 'phone', 'company', 'lineId', 'email', 'message'].map((f) => ({ [f]: { contains: sp.q, mode: 'insensitive' } })) }),
  }
  const leads = await prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' }, take: 200 })
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString()
  const fmt = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' })
  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-heading">ลูกค้า (Leads)</h1><p className="text-sm text-muted">{leads.length} รายการ{leads.length === 200 && ' (แสดง 200 ล่าสุด)'}</p></div>
        <a href={`/admin/leads/export${qs ? `?${qs}` : ''}`} className="btn btn-ghost !py-2 text-sm">ดาวน์โหลด CSV</a>
      </div>
      <form className="mt-5 grid gap-2 rounded-2xl border border-rule bg-white p-3 sm:grid-cols-[1fr_auto_auto_auto]">
        <input name="q" defaultValue={sp.q} placeholder="ค้นหา ชื่อ เบอร์ บริษัท LINE…" className={inputCls} />
        <select name="kind" defaultValue={sp.kind ?? ''} className={inputCls}><option value="">ทุกประเภท</option>{Object.entries(LEAD_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="status" defaultValue={sp.status ?? ''} className={inputCls}><option value="">ทุกสถานะ</option>{Object.entries(LEAD_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="btn btn-ghost !py-2 text-sm">กรอง</button>
      </form>
      <ul className="mt-5 grid gap-3">
        {leads.length === 0 && <li className="rounded-2xl border border-dashed border-rule p-10 text-center text-muted">ยังไม่มีลูกค้าในเงื่อนไขนี้</li>}
        {leads.map((l) => (
          <li key={l.id} className="rounded-2xl border border-rule bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusColor[l.status] ?? statusColor.new}`}>{LEAD_STATUSES[l.status as keyof typeof LEAD_STATUSES] ?? l.status}</span>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium">{LEAD_KINDS[l.kind]}</span>
                  <span className="text-xs text-muted">{fmt.format(l.createdAt)}</span>
                </p>
                <p className="mt-1 text-lg font-semibold text-heading">{l.name}{l.company && <span className="font-normal text-muted"> · {l.company}</span>}</p>
                <p className="text-sm">
                  <a href={`tel:${l.phone.replace(/[^0-9+]/g, '')}`} className="font-semibold text-brand">{l.phone}</a>
                  {l.lineId && <> · LINE {l.lineId}</>}{l.email && <> · {l.email}</>}{l.province && <> · {l.province}</>}
                </p>
              </div>
              <p className="text-right text-xs text-muted">ที่มา: <b className="text-ink">{leadSource(l)}</b>{l.utmCampaign && <><br />แคมเปญ: {l.utmCampaign}</>}<br />หน้าแรกที่เข้า: {l.landingPage || '–'}</p>
            </div>
            {(l.productSlug || l.btu || l.quantity) && (
              <p className="mt-2 text-sm">สนใจ: {l.productSlug && <Link href={`/products/${l.productSlug}`} target="_blank" className="text-brand underline">{l.productSlug}</Link>}{l.btu && ` · ${l.btu.toLocaleString()} BTU`}{l.quantity && ` · ${l.quantity} เครื่อง`}</p>
            )}
            {l.message && <p className="mt-2 whitespace-pre-line rounded-lg bg-surface p-3 text-sm">{l.message}</p>}
            <form action={updateLead.bind(null, l.id)} className="mt-3 grid gap-2 sm:grid-cols-[180px_1fr_auto]">
              <select name="status" defaultValue={l.status} className={inputCls}>{Object.entries(LEAD_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <input name="note" defaultValue={l.note} placeholder="บันทึกการติดตาม (เห็นเฉพาะทีม)" className={inputCls} />
              <SubmitButton>บันทึก</SubmitButton>
            </form>
          </li>
        ))}
      </ul>
    </div>
  )
}
