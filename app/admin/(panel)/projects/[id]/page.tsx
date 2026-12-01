import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { ProjectForm } from '../ProjectForm'
import { deleteProject } from '../actions'
import { ConfirmButton } from '@/components/admin/ui'
import { safeReturn } from '@/lib/safeReturn'

export const metadata = { title: 'แก้ไขผลงาน' }

export default async function EditProject({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ return?: string }> }) {
  const ret = (await searchParams).return
  const returnTo = safeReturn(ret) ?? undefined
  await requireAdmin(['ADMIN', 'ASSISTANT'])
  const { id } = await params
  const project = id === 'new' ? undefined : await prisma.project.findUnique({ where: { id } })
  if (id !== 'new' && !project) notFound()
  return (
    <div className="max-w-4xl">
      <Link href={returnTo ?? '/projects'} className="text-sm text-muted hover:text-brand">← กลับไปหน้าเว็บ</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold text-heading">{project ? `แก้ไข: ${project.title}` : 'เพิ่มผลงานใหม่'}</h1>
      <ProjectForm project={project ?? undefined} returnTo={returnTo} />
      {project && (
        <form action={deleteProject.bind(null, project.id, returnTo)} className="mt-10 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/50 p-4">
          <p className="text-sm text-red-700">ลบผลงานนี้ออกจากเว็บ (กู้คืนไม่ได้)</p>
          <ConfirmButton message={`ลบผลงาน "${project.title}"?`}>ลบผลงาน</ConfirmButton>
        </form>
      )}
    </div>
  )
}
