import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { StepTabs } from '@/components/StepTabs'
import { PageHeader } from '@/components/PageHeader'
import { CtaQuote } from '@/components/CtaQuote'
import { JsonLd } from '@/components/JsonLd'
import { SITE_URL, AREA_SERVED_LD } from '@/lib/site'
import { alternates, getDict, hasLocale, href } from '@/lib/i18n'

export async function generateMetadata({ params }: PageProps<'/[lang]/project-work'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang).projectWork
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(lang, '/project-work') }
}

export default async function ProjectWorkPage({ params }: PageProps<'/[lang]/project-work'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const d = getDict(lang)
  const t = d.projectWork
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Service', serviceType: 'HVAC installation for government tenders, dormitories, factories and buildings', provider: { '@id': `${SITE_URL}/#business` }, areaServed: AREA_SERVED_LD }} />
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/project-work'), label: d.nav.projectWork }]} eyebrow={d.nav.projectWork} title={t.title} intro={t.intro} />
      <section className="container-x py-12">
        <h2 className="text-2xl font-bold text-heading">{t.stepsTitle}</h2>
        <StepTabs steps={t.steps} short={t.stepsShort} label={t.stepsTitle} className="mt-6 lg:hidden" />
        <ol className="mt-6 hidden gap-4 lg:grid lg:grid-cols-5">
          {t.steps.map(([a, b], i) => (
            <li key={a} className="rounded-2xl border border-rule bg-card p-5"><p className="text-sm font-bold text-brand">0{i + 1}</p><p className="mt-1 font-semibold text-heading">{a}</p><p className="mt-2 text-sm text-muted">{b}</p></li>
          ))}
        </ol>
        <h2 className="mt-14 text-2xl font-bold text-heading">{t.systemsTitle}</h2>
        <ul className="mt-5 flex flex-wrap gap-2">{t.systems.map((s) => <li key={s} className="slant bg-surface px-4 py-2 text-sm font-medium text-ink">{s}</li>)}</ul>
      </section>
      <CtaQuote lang={lang} kind="PROJECT" title={t.quoteTitle} body={t.quoteBody} />
    </>
  )
}
