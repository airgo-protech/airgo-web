import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CtaQuote } from '@/components/CtaQuote'
import { PageHeader } from '@/components/PageHeader'
import { CATALOG_OPEN } from '@/lib/catalogOpen'
import { getDict, hasLocale } from '@/lib/i18n'

// Shown at every catalogue address while CATALOG_OPEN is false (see proxy.ts).
export async function generateMetadata({ params }: PageProps<'/[lang]/catalog-update'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  return { title: getDict(lang).catalogUpdate.title, robots: { index: false, follow: true }, alternates: { canonical: null, languages: {} } }
}

export default async function CatalogUpdatePage({ params }: PageProps<'/[lang]/catalog-update'>) {
  const { lang } = await params
  if (!hasLocale(lang) || CATALOG_OPEN) notFound()
  const d = getDict(lang)
  const t = d.catalogUpdate
  return (
    <>
      <PageHeader compact lang={lang} eyebrow={d.nav.products} title={t.title} intro={t.intro} />
      <CtaQuote lang={lang} kind="INSTALL" title={d.quoteCta} body={d.products.quoteBody} />
    </>
  )
}
