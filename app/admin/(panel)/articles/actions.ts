'use server'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { audit } from '@/lib/audit'
import { revalidatePublic } from '@/lib/revalidate'
import { safeReturn } from '@/lib/safeReturn'

export type ArticleState = { error?: string }
const s = (f: FormData, k: string, max = 300) => String(f.get(k) ?? '').trim().slice(0, max)

// Thai titles make readable slugs; keep letters (any script), digits and dashes.
const slugify = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80)

export async function saveArticle(id: string | null, _: ArticleState, f: FormData): Promise<ArticleState> {
  const me = await requireAdmin()
  const title = s(f, 'title', 200)
  if (!title) return { error: 'กรุณากรอกชื่อบทความ' }
  const body = s(f, 'body', 60000)
  if (!body) return { error: 'กรุณาเขียนเนื้อหา' }
  const date = new Date(s(f, 'publishedAt', 30))
  const cover = f.getAll('cover').map(String).find((u) => u.startsWith('/') || u.startsWith('https://')) ?? ''
  const data = {
    title, body, cover, excerpt: s(f, 'excerpt', 300) || body.replace(/!\[[^\]]*\]\([^)]*\)|[#*>-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 200),
    hidden: f.get('hidden') === 'on', ...(Number.isFinite(date.getTime()) && { publishedAt: date }),
  }
  let slug: string
  if (id) {
    slug = (await prisma.article.update({ where: { id }, data, select: { slug: true } })).slug
    await audit(me, 'update', 'article', id, title)
  } else {
    const base = slugify(title) || `article-${Date.now().toString(36)}`
    slug = base
    for (let i = 2; await prisma.article.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`
    const created = await prisma.article.create({ data: { ...data, slug } })
    await audit(me, 'create', 'article', created.id, title)
  }
  revalidatePublic()
  redirect(safeReturn(f.get('return')) ?? `/articles/${encodeURIComponent(slug)}`)
}

export async function deleteArticle(id: string) {
  const me = await requireAdmin()
  const gone = await prisma.article.delete({ where: { id } })
  await audit(me, 'delete', 'article', id, gone.title)
  revalidatePublic()
  redirect('/articles')
}
