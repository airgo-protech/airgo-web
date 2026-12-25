import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CtaQuote } from '@/components/CtaQuote'
import { JsonLd } from '@/components/JsonLd'
import { PageHeader } from '@/components/PageHeader'
import { getFaq } from '@/lib/faq'
import { alternates, getDict, hasLocale, href } from '@/lib/i18n'

export async function generateMetadata({ params }: PageProps<'/[lang]/faq'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang).faq
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(lang, '/faq') }
}

export default async function FaqPage({ params }: PageProps<'/[lang]/faq'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const d = getDict(lang)
  const t = d.faq
  const groups = getFaq(lang)
  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang,
        mainEntity: groups.flatMap((g) => g.items).map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
      }} />
      <PageHeader compact lang={lang} crumbs={[{ href: href(lang, '/faq'), label: d.nav.faq }]} title={t.title} intro={t.intro} />
      <div className="container-x space-y-12 py-12">
        {groups.map((g) => (
          <section key={g.title} className="grid gap-4 lg:grid-cols-[1fr_2.4fr] lg:gap-10">
            <h2 className="text-2xl font-bold text-heading">{g.title}</h2>
            <div className="divide-y divide-rule border-y border-rule">
              {g.items.map((x) => (
                <div key={x.q} className="py-5">
                  <h3 className="text-lg font-semibold text-heading">{x.q}</h3>
                  <p className="mt-2 leading-relaxed text-ink/85">{x.a}</p>
                  {x.article && <Link href={href(lang, `/articles/${x.article}`)} aria-label={`${t.readArticle}: ${x.q}`} className="mt-2 inline-block font-semibold text-brand">{t.readArticle}</Link>}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <CtaQuote lang={lang} kind="INSTALL" title={t.quoteTitle} body={t.quoteBody} />
    </>
  )
}
