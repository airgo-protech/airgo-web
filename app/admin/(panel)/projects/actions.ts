'use server'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { revalidatePublic } from '@/lib/revalidate'
import type { Sector } from '@/generated/prisma/enums'

export type ProjectState = { error?: string }

/** Only same-site paths (e.g. "/projects#siriraj-hospital", "/en/projects"); never "//host" or a URL. */
const safeReturn = (v: FormDataEntryValue | null) => {
  const s = typeof v === 'string' ? v : ''
  return /^\/(?![\/\\])[\w\-/.#?=&%]*$/.test(s) && s.length < 200 ? s : null
}
const SECTORS: Sector[] = ['GOVERNMENT', 'PRIVATE', 'RESIDENTIAL']
const s = (f: FormData, k: string, max = 300) => String(f.get(k) ?? '').trim().slice(0, max)

const slugify = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)

async function uniqueSlug(base: string, exceptId?: string) {
  let slug = base || `project-${Date.now().toString(36)}`
  for (let i = 2; await prisma.project.findFirst({ where: { slug, NOT: exceptId ? { id: exceptId } : undefined } }); i++) slug = `${base}-${i}`
  return slug
}

export async function saveProject(id: string | null, _: ProjectState, f: FormData): Promise<ProjectState> {
  await requireAdmin(['ADMIN', 'ASSISTANT'])
  const title = s(f, 'title', 200)
  if (!title) return { error: 'กรุณากรอกชื่อผลงาน' }
  const sector = s(f, 'sector') as Sector
  if (!SECTORS.includes(sector)) return { error: 'กรุณาเลือกประเภทลูกค้า' }
  const unitsRaw = parseInt(s(f, 'units', 9), 10)
  const images = f.getAll('images').map(String).filter((u) => u.startsWith('/') || u.startsWith('https://')).slice(0, 40)
  const data = {
    title, titleEn: s(f, 'titleEn', 200), client: s(f, 'client', 200) || title, sector,
    brandName: s(f, 'brandName', 60), unitType: s(f, 'unitType', 120),
    units: Number.isFinite(unitsRaw) && unitsRaw > 0 ? unitsRaw : null,
    summary: s(f, 'summary', 2000), summaryEn: s(f, 'summaryEn', 2000), images,
  }
  if (id) {
    await prisma.project.update({ where: { id }, data })
  } else {
    const slug = await uniqueSlug(slugify(data.titleEn || ''))
    const first = await prisma.project.findFirst({ orderBy: { sortOrder: 'asc' }, select: { sortOrder: true } })
    await prisma.project.create({ data: { ...data, slug, sortOrder: (first?.sortOrder ?? 0) - 1 } }) // newest first
  }
  revalidatePublic()
  redirect(safeReturn(f.get('return')) ?? '/admin/projects?saved=1')
}

export async function deleteProject(id: string) {
  await requireAdmin(['ADMIN', 'ASSISTANT'])
  await prisma.project.delete({ where: { id } })
  revalidatePublic()
  redirect('/admin/projects?deleted=1')
}

export async function moveProject(id: string, dir: -1 | 1) {
  await requireAdmin(['ADMIN', 'ASSISTANT'])
  const all = await prisma.project.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true } })
  const i = all.findIndex((p) => p.id === id), j = i + dir
  if (i < 0 || j < 0 || j >= all.length) return
  ;[all[i], all[j]] = [all[j], all[i]]
  await prisma.$transaction(all.map((p, n) => prisma.project.update({ where: { id: p.id }, data: { sortOrder: n } })))
  revalidatePublic()
}
