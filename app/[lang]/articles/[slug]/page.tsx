import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { ArticleBody } from '@/components/ArticleBody'
import { CoverImage } from '@/components/CoverImage'
import { JsonLd } from '@/components/JsonLd'
import { StaffEditLink } from '@/components/StaffEditLink'
import { coverSize } from '@/lib/coverSize'
import { SITE_URL, company, lineHref, telHref } from '@/lib/site'
import { getDict, hasLocale, href, locales } from '@/lib/i18n'

export const revalidate = 3600

export async function generateStaticParams() {
  const rows = await prisma.article.findMany({ where: { hidden: false }, select: { slug: true } })
  return locales.flatMap((lang) => rows.map((r) => ({ lang, slug: r.slug })))
}

const getArticle = (slug: string) => prisma.article.findFirst({ where: { slug: decodeURIComponent(slug), hidden: false } })

export async function generateMetadata({ params }: PageProps<'/[lang]/articles/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params
  if (!hasLocale(lang)) return {}
  const a = await getArticle(slug)
  if (!a) return {}
  const path = `/articles/${a.slug}`
  return {
    title: a.title,
    description: a.excerpt.slice(0, 160),
    // articles are Thai-only: the Thai URL is canonical, the /en copy isn't indexed
    alternates: { canonical: href('th', path), languages: { th: href('th', path) } },
    ...(lang === 'en' && { robots: { index: false, follow: true } }),
    openGraph: { type: 'article', title: a.title, description: a.excerpt, images: a.cover ? [a.cover] : [], publishedTime: a.publishedAt.toISOString() },
  }
}

export default async function ArticlePage({ params }: PageProps<'/[lang]/articles/[slug]'>) {
  const { lang, slug } = await params
  if (!hasLocale(lang)) notFound()
  const a = await getArticle(slug)
  if (!a) notFound()
  const d = getDict(lang)
  const t = d.articles
  const [coverW, coverH] = coverSize(a.cover ?? '')
  const more = await prisma.article.findMany({ where: { hidden: false, NOT: { id: a.id } }, orderBy: { publishedAt: 'desc' }, take: 3, select: { slug: true, title: true, cover: true } })
  const date = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'th-TH', { dateStyle: 'long', timeZone: 'Asia/Bangkok' }).format(a.publishedAt)
  const url = `${SITE_URL}${href('th', `/articles/${a.slug}`)}`

  return (
    <article className="container-x max-w-3xl py-10">
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.excerpt, inLanguage: 'th',
        image: a.cover ? [`${SITE_URL}${a.cover}`] : undefined, datePublished: a.publishedAt.toISOString(), dateModified: a.updatedAt.toISOString(),
        author: { '@id': `${SITE_URL}/#business` }, publisher: { '@id': `${SITE_URL}/#business` }, mainEntityOfPage: url,
      }} />
      <nav aria-label="breadcrumb" className="text-sm text-muted">
        <Link href={href(lang, '/')} className="hover:text-brand">{d.crumbsHome}</Link> / <Link href={href(lang, '/articles')} className="hover:text-brand">{d.nav.articles}</Link>
      </nav>
      <h1 className="mt-4 text-3xl font-bold leading-tight text-heading md:text-4xl">{a.title}</h1>
      <p className="mt-3 text-sm text-muted">{date}{t.thaiOnly && <> · {t.thaiOnly}</>}</p>
      <div className="mt-3"><StaffEditLink to={`/admin/articles/${a.id}`}>✎ {lang === 'en' ? 'Edit article' : 'แก้ไขบทความ'}</StaffEditLink></div>
      {a.cover && (
        <div className="mt-6 overflow-hidden rounded-3xl bg-surface">
          <Image
            src={a.cover} alt={a.title} width={coverW} height={coverH} preload sizes="(min-width:768px) 768px, 100vw" className="mx-auto h-auto object-contain"
            // full width, at most 80vh tall; the fixed ratio keeps the space while the picture loads
            style={{ aspectRatio: `${coverW} / ${coverH}`, width: `min(100%, ${((80 * coverW) / coverH).toFixed(2)}vh)` }}
          />
        </div>
      )}
      <div className="mt-6"><ArticleBody body={a.body} title={a.title} /></div>

      <aside className="mt-12 rounded-3xl bg-dark p-6 text-white md:p-8">
        <p className="text-xl font-bold">{t.ctaTitle}</p>
        <p className="mt-1 text-white/75">{t.ctaBody}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={telHref(company.phone)} data-track="call" className="btn btn-primary">{d.call} {company.phone}</a>
          {company.lineId && <a href={lineHref(company.lineId)} target="_blank" rel="noopener" data-track="line" className="btn btn-line">{d.chatLine}</a>}
          <Link href={href(lang, '/contact')} className="btn btn-on-dark">{d.quoteCta}</Link>
        </div>
      </aside>

      {more.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-bold text-heading">{t.more}</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {more.map((m) => (
              <li key={m.slug}>
                <Link href={href(lang, `/articles/${m.slug}`)} className="cut group block overflow-hidden border border-rule bg-card hover:border-brand">
                  {m.cover ? <CoverImage src={m.cover} alt="" sizes="240px" /> : <div className="aspect-square bg-surface" />}
                  <p className="line-clamp-2 p-3 text-sm font-semibold text-heading group-hover:text-brand">{m.title}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-10"><Link href={href(lang, '/articles')} className="font-semibold text-brand">{t.back}</Link></p>
    </article>
  )
}
