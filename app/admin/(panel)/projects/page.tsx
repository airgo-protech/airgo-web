import Link from 'next/link'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { deleteProject, moveProject } from './actions'
import { ConfirmButton } from '@/components/admin/ui'

export const metadata = { title: 'ผลงาน' }
const sectorLabel = { GOVERNMENT: 'ภาครัฐ', PRIVATE: 'เอกชน', RESIDENTIAL: 'บ้านพักอาศัย' } as const

export default async function ProjectsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  await requireAdmin(['ADMIN', 'ASSISTANT'])
  const sp = await searchParams
  const projects = await prisma.project.findMany({ orderBy: { sortOrder: 'asc' } })
  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-heading">ผลงาน</h1><p className="text-sm text-muted">{projects.length} ผลงาน · ลำดับบนสุดแสดงก่อนในหน้าเว็บ</p></div>
        <Link href="/admin/projects/new" className="btn btn-primary !py-2 text-sm">+ เพิ่มผลงาน</Link>
      </div>
      {sp.saved && <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">บันทึกแล้ว หน้าเว็บอัปเดตเรียบร้อย</p>}
      {sp.deleted && <p className="mt-4 rounded-lg bg-surface px-4 py-2 text-sm">ลบผลงานแล้ว</p>}
      <ul className="mt-6 grid gap-3">
        {projects.map((p, i) => (
          <li key={p.id} className="flex items-center gap-4 rounded-2xl border border-rule bg-white p-3">
            <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-heading">{p.title}</p>
              <p className="truncate text-xs text-muted">{sectorLabel[p.sector]} · {p.images.length} รูป{p.brandName && ` · ${p.brandName}`}{p.units ? ` · ${p.units} เครื่อง` : ''}{!p.titleEn && ' · ⚠ ยังไม่มีชื่อภาษาอังกฤษ'}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <form action={moveProject.bind(null, p.id, -1)}><button disabled={i === 0} className="rounded px-2 py-1 text-muted hover:bg-surface disabled:opacity-30" aria-label="เลื่อนขึ้น">↑</button></form>
              <form action={moveProject.bind(null, p.id, 1)}><button disabled={i === projects.length - 1} className="rounded px-2 py-1 text-muted hover:bg-surface disabled:opacity-30" aria-label="เลื่อนลง">↓</button></form>
              <Link href={`/admin/projects/${p.id}`} className="rounded-lg border border-rule px-3 py-2 text-sm hover:border-brand hover:text-brand">แก้ไข</Link>
              <form action={deleteProject.bind(null, p.id)}><ConfirmButton message={`ลบผลงาน "${p.title}"?`}>ลบ</ConfirmButton></form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
