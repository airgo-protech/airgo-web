import { CoverImage } from '@/components/CoverImage'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/PageHeader'
import { StaffEditLink, cardEditCls } from '@/components/StaffEditLink'
import { alternates, getDict, hasLocale, href } from '@/lib/i18n'

export const revalidate = 3600

export async function generateMetadata({ params }: PageProps<'/[lang]/articles'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang).articles
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(lang, '/articles') }
}

const fmtDate = (d: Date, lang: string) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'th-TH', { dateStyle: 'medium', timeZone: 'Asia/Bangkok' }).format(d)

export default async function ArticlesPage({ params }: PageProps<'/[lang]/articles'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const d = getDict(lang)
  const t = d.articles
  const articles = await prisma.article.findMany({ where: { hidden: false }, orderBy: { publishedAt: 'desc' }, select: { id: true, slug: true, title: true, excerpt: true, cover: true, publishedAt: true } })
  const [first, ...rest] = articles
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/articles'), label: d.nav.articles }]} eyebrow={d.nav.articles} title={t.title} intro={[t.intro, t.thaiOnly].filter(Boolean).join(' ')} />
      <div className="container-x py-10">
        <div className="mb-6"><StaffEditLink to="/admin/articles/new">+ {lang === 'en' ? 'New article' : 'เขียนบทความใหม่'}</StaffEditLink></div>
        {first && (
          <div className="relative mb-10">
            <StaffEditLink to={`/admin/articles/${first.id}`} className={cardEditCls}>✎ {lang === 'en' ? 'Edit' : 'แก้ไข'}</StaffEditLink>
            <Link href={href(lang, `/articles/${first.slug}`)} className="group grid overflow-hidden rounded-3xl border border-rule bg-card transition hover:shadow-lg md:grid-cols-2">
              {first.cover ? <CoverImage src={first.cover} alt={first.title} priority sizes="(min-width:768px) 600px, 100vw" className="aspect-[4/3] md:aspect-auto md:min-h-[22rem]" /> : <div className="aspect-[4/3] bg-surface" />}
              <div className="flex flex-col justify-center p-6 md:p-10">
                <p className="text-sm text-muted">{fmtDate(first.publishedAt, lang)}</p>
                <h2 className="mt-2 text-2xl font-bold leading-snug text-heading md:text-3xl">{first.title}</h2>
                <p className="mt-3 line-clamp-3 text-muted">{first.excerpt}</p>
                <p className="mt-5 font-semibold text-brand">{t.readMore} →</p>
              </div>
            </Link>
          </div>
        )}
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <li key={a.id} className="relative flex">
              <StaffEditLink to={`/admin/articles/${a.id}`} className={cardEditCls}>✎ {lang === 'en' ? 'Edit' : 'แก้ไข'}</StaffEditLink>
              <Link href={href(lang, `/articles/${a.slug}`)} className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-rule bg-card transition hover:-translate-y-0.5 hover:shadow-lg">
                {a.cover ? <CoverImage src={a.cover} alt={a.title} sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" className="aspect-[4/3]" /> : <div className="aspect-[4/3] bg-surface" />}
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-muted">{fmtDate(a.publishedAt, lang)}</p>
                  <h3 className="mt-1 line-clamp-2 font-bold leading-snug text-heading">{a.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">{a.excerpt}</p>
                  <p className="mt-auto pt-4 text-sm font-semibold text-brand">{t.readMore} →</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
