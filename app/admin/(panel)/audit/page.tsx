import Link from 'next/link'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { AUDIT_ACTIONS, AUDIT_ENTITIES } from '@/lib/audit'
import { inputCls } from '@/components/admin/ui'
import type { Prisma } from '@/generated/prisma/client'

export const metadata = { title: 'ประวัติการแก้ไข' }

const PER_PAGE = 100
type SP = { entity?: string; user?: string; page?: string }

// Who changed what in the back office. Lead follow-ups have their own history on each lead.
export default async function AuditPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin()
  const sp = await searchParams
  const where: Prisma.AuditLogWhereInput = {
    ...(sp.entity && sp.entity in AUDIT_ENTITIES && { entity: sp.entity }),
    ...(sp.user && { userName: sp.user }),
  }
  const page = Math.max(1, parseInt(sp.page ?? '1', 10) || 1)
  const [total, rows, names] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ where, orderBy: { id: 'desc' }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    prisma.auditLog.findMany({ distinct: ['userName'], select: { userName: true }, orderBy: { userName: 'asc' } }),
  ])
  const pages = Math.max(1, Math.ceil(total / PER_PAGE))
  const link = (p: number) => `/admin/audit?${new URLSearchParams({ ...(sp.entity && { entity: sp.entity }), ...(sp.user && { user: sp.user }), page: String(p) })}`
  const fmt = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' })
  const href = (entity: string, id: string) =>
    entity === 'product' ? `/admin/products/${id}` : entity === 'project' ? `/admin/projects/${id}` : entity === 'article' ? `/admin/articles/${id}`
      : entity === 'brand' ? '/admin/brands' : entity === 'user' ? '/admin/users' : null

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold text-heading">ประวัติการแก้ไข</h1>
      <p className="text-sm text-muted">ใครเพิ่ม แก้ หรือลบอะไรในระบบ และการเข้าสู่ระบบ · {total.toLocaleString()} รายการ</p>
      <form className="mt-4 grid gap-2 rounded-2xl border border-rule bg-white p-3 sm:grid-cols-[1fr_1fr_auto]">
        <select name="entity" defaultValue={sp.entity ?? ''} className={inputCls}><option value="">ทุกประเภท</option>{Object.entries(AUDIT_ENTITIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="user" defaultValue={sp.user ?? ''} className={inputCls}><option value="">ทุกคน</option>{names.map((n) => <option key={n.userName} value={n.userName}>{n.userName}</option>)}</select>
        <button className="btn btn-ghost !py-2 text-sm">กรอง</button>
      </form>
      <ul className="mt-4 divide-y divide-rule rounded-2xl border border-rule bg-white text-sm">
        {rows.length === 0 && <li className="p-6 text-center text-muted">ยังไม่มีประวัติ</li>}
        {rows.map((r) => {
          const to = r.action !== 'delete' ? href(r.entity, r.entityId) : null
          return (
            <li key={String(r.id)} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-2.5">
              <span>
                <b className="text-heading">{r.userName || '–'}</b>{' '}
                <span className={r.action === 'delete' ? 'font-semibold text-brand' : 'text-muted'}>{AUDIT_ACTIONS[r.action as keyof typeof AUDIT_ACTIONS] ?? r.action}</span>{' '}
                {r.action !== 'login' && <>{AUDIT_ENTITIES[r.entity as keyof typeof AUDIT_ENTITIES] ?? r.entity}{' '}</>}
                {to ? <Link href={to} className="text-heading underline decoration-rule hover:text-brand">{r.label}</Link> : <span className="text-heading">{r.action === 'login' ? <span className="text-xs text-muted">IP {r.label || '–'}</span> : r.label}</span>}
              </span>
              <span className="text-xs text-muted">{fmt.format(r.createdAt)}</span>
            </li>
          )
        })}
      </ul>
      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-center gap-2 text-sm">
          {page > 1 && <Link href={link(page - 1)} className="btn btn-ghost !py-1.5">← ก่อนหน้า</Link>}
          <span className="text-muted">หน้า {page} / {pages}</span>
          {page < pages && <Link href={link(page + 1)} className="btn btn-ghost !py-1.5">ถัดไป →</Link>}
        </nav>
      )}
    </div>
  )
}
