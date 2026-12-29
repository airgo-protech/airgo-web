'use server'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { audit } from '@/lib/audit'
import { revalidatePublic } from '@/lib/revalidate'
import { safeReturn } from '@/lib/safeReturn'
import type { Sector } from '@/generated/prisma/enums'

export type ProjectState = { error?: string }

const SECTORS: Sector[] = ['GOVERNMENT', 'PRIVATE', 'RESIDENTIAL']
const s = (f: FormData, k: string, max = 300) => String(f.get(k) ?? '').trim().slice(0, max)

const slugify = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)

async function uniqueSlug(base: string, exceptId?: string) {
  let slug = base || `project-${Date.now().toString(36)}`
  for (let i = 2; await prisma.project.findFirst({ where: { slug, NOT: exceptId ? { id: exceptId } : undefined } }); i++) slug = `${base}-${i}`
  return slug
}

export async function saveProject(id: string | null, _: ProjectState, f: FormData): Promise<ProjectState> {
  const me = await requireAdmin(['ADMIN', 'ASSISTANT'])
  const title = s(f, 'title', 200)
  if (!title) return { error: 'กรุณากรอกชื่อผลงาน' }
  const sector = s(f, 'sector') as Sector
  if (!SECTORS.includes(sector)) return { error: 'กรุณาเลือกประเภทลูกค้า' }
  const unitsRaw = parseInt(s(f, 'units', 9), 10)
  const yearRaw = s(f, 'yearBe', 9)
  const yearBe = yearRaw ? Number(yearRaw) : null
  if (yearBe !== null && !(Number.isInteger(yearBe) && yearBe >= 2500 && yearBe <= 2600)) return { error: 'กรุณากรอกปีเป็น พ.ศ. 4 หลัก เช่น 2566' }
  const images = f.getAll('images').map(String).filter((u) => u.startsWith('/') || u.startsWith('https://')).slice(0, 40)
  const data = {
    title, titleEn: s(f, 'titleEn', 200), client: s(f, 'client', 200) || title, sector,
    brandName: s(f, 'brandName', 60), unitType: s(f, 'unitType', 120),
    units: Number.isFinite(unitsRaw) && unitsRaw > 0 ? unitsRaw : null, yearBe,
    summary: s(f, 'summary', 2000), summaryEn: s(f, 'summaryEn', 2000), images,
  }
  let slug: string
  if (id) {
    slug = (await prisma.project.update({ where: { id }, data, select: { slug: true } })).slug
    await audit(me, 'update', 'project', id, title)
  } else {
    slug = await uniqueSlug(slugify(data.titleEn || ''))
    const first = await prisma.project.findFirst({ orderBy: { sortOrder: 'asc' }, select: { sortOrder: true } })
    const created = await prisma.project.create({ data: { ...data, slug, sortOrder: (first?.sortOrder ?? 0) - 1 } }) // newest first
    await audit(me, 'create', 'project', created.id, title)
  }
  revalidatePublic()
  redirect(safeReturn(f.get('return')) ?? `/projects#${slug}`)
}

export async function deleteProject(id: string, returnTo?: string) {
  const me = await requireAdmin(['ADMIN', 'ASSISTANT'])
  const gone = await prisma.project.delete({ where: { id } })
  await audit(me, 'delete', 'project', id, gone.title)
  revalidatePublic()
  redirect(safeReturn(returnTo?.split('#')[0]) ?? '/projects')
}
