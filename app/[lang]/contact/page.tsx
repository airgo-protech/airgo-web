import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHeader } from '@/components/PageHeader'
import { QuoteForm } from '@/components/QuoteForm'
import { company, fullAddress, lineHref, telHref } from '@/lib/site'
import { alternates, getDict, hasLocale, href } from '@/lib/i18n'

export async function generateMetadata({ params }: PageProps<'/[lang]/contact'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang).contact
  return { title: t.metaTitle, description: `${lang === 'en' ? company.nameEn : company.nameTh} · ${company.phone} · ${fullAddress()}`, alternates: alternates(lang, '/contact') }
}

export default async function ContactPage({ params }: PageProps<'/[lang]/contact'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const d = getDict(lang)
  const t = d.contact
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/contact'), label: d.nav.contact }]} eyebrow={d.nav.contact} title={t.title} intro={t.intro} />
      <div className="container-x grid gap-10 py-12 md:grid-cols-[1fr_1.5fr]">
        <aside className="space-y-5 text-[15px]">
          <div><p className="text-sm font-semibold text-muted">{t.phone}</p><a href={telHref(company.landline)} className="block text-2xl font-bold text-heading">{company.landline}</a><p className="text-sm text-muted">{company.landlineRole[lang]}</p><a href={telHref(company.phone)} className="mt-3 block text-2xl font-bold text-heading">{company.phone}</a><p className="text-sm text-muted">{company.phoneRole[lang]}</p></div>
          {company.lineId && <a href={lineHref(company.lineId)} target="_blank" rel="noopener" data-track="line" className="btn btn-line w-full">{d.chatLine} {company.lineId}</a>}
          <div><p className="text-sm font-semibold text-muted">{t.email}</p><a href={`mailto:${company.email}`}>{company.email}</a></div>
          <div><p className="text-sm font-semibold text-muted">{t.address}</p><address className="not-italic">{lang === 'en' ? company.nameEn : company.nameTh}<br />{fullAddress()}</address><a href={company.mapUrl} target="_blank" rel="noopener" className="mt-1 inline-block font-semibold text-brand">{t.openMap}</a></div>
          <div><p className="text-sm font-semibold text-muted">{t.hours}</p><p>{lang === 'en' ? 'Mon–Sat 08:00–17:00' : company.hours}</p></div>
        </aside>
        <div className="rounded-3xl border border-rule bg-card p-6 md:p-8"><QuoteForm lang={lang} t={d.form} defaultKind="PROJECT" /></div>
      </div>
    </>
  )
}
