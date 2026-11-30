import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/PageHeader'
import { company } from '@/lib/site'
import { alternates, getDict, hasLocale, href } from '@/lib/i18n'

export async function generateMetadata({ params }: PageProps<'/[lang]/about'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const d = getDict(lang)
  return { title: d.nav.about, description: d.about.metaDescription(company.founded), alternates: alternates(lang, '/about') }
}

export default async function AboutPage({ params }: PageProps<'/[lang]/about'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const d = getDict(lang)
  const t = d.about
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/about'), label: d.nav.about }]} eyebrow={d.nav.about} title={lang === 'en' ? company.nameEn : company.nameTh} intro={t.intro(company.founded)} />
      <section className="container-x grid gap-4 py-12 sm:grid-cols-2">
        {t.values.map(([a, b]) => <div key={a} className="rounded-2xl border border-rule bg-card p-6"><h2 className="text-lg font-bold text-heading">{a}</h2><p className="mt-2 text-muted">{b}</p></div>)}
      </section>
      <section className="container-x">
        <div className="rounded-3xl bg-surface p-8">
          <h2 className="text-xl font-bold text-heading">{t.visionTitle}</h2>
          <p className="mt-2 text-ink/85">{t.vision}</p>
        </div>
      </section>
    </>
  )
}
