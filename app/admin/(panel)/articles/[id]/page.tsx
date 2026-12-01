import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { safeReturn } from '@/lib/safeReturn'
import { ConfirmButton } from '@/components/admin/ui'
import { ArticleForm } from '../ArticleForm'
import { deleteArticle } from '../actions'

export const metadata = { title: 'บทความ' }

export default async function EditArticle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ return?: string }> }) {
  await requireAdmin()
  const { id } = await params
  const returnTo = safeReturn((await searchParams).return) ?? undefined
  const a = id === 'new' ? null : await prisma.article.findUnique({ where: { id } })
  if (id !== 'new' && !a) notFound()
  return (
    <div className="max-w-4xl">
      <Link href={returnTo ?? '/articles'} className="text-sm text-muted hover:text-brand">← กลับไปหน้าเว็บ</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold text-heading">{a ? `แก้ไข: ${a.title}` : 'เขียนบทความใหม่'}</h1>
      <ArticleForm a={a ? { ...a, publishedAt: a.publishedAt.toISOString() } : undefined} returnTo={returnTo} />
      {a && (
        <form action={deleteArticle.bind(null, a.id)} className="mt-10 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/50 p-4">
          <p className="text-sm text-red-700">ลบบทความนี้ออกจากเว็บ (กู้คืนไม่ได้)</p>
          <ConfirmButton message={`ลบบทความ "${a.title}"?`}>ลบบทความ</ConfirmButton>
        </form>
      )}
    </div>
  )
}
