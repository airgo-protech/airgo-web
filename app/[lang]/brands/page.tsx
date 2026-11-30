import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getBrands } from '@/lib/catalog'
import { PageHeader } from '@/components/PageHeader'
import { alternates, getDict, hasLocale, href } from '@/lib/i18n'

export const revalidate = 3600

export async function generateMetadata({ params }: PageProps<'/[lang]/brands'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang).brands
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(lang, '/brands') }
}

export default async function BrandsPage({ params }: PageProps<'/[lang]/brands'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const d = getDict(lang)
  const brands = await getBrands()
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/brands'), label: d.nav.brands }]} eyebrow={d.nav.brands} title={d.brands.title} intro={d.brands.intro} />
      <div className="container-x grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((b) => (
          <Link key={b.slug} href={href(lang, `/brands/${b.slug}`)} className={`rounded-2xl border p-6 transition hover:border-brand hover:shadow-lg ${b.featured ? 'border-tasaki bg-tasaki/10' : 'border-rule bg-card'}`}>
            <p className="text-2xl font-bold text-heading">{b.name}</p>
            <p className="mt-2 text-sm text-muted">{b._count.products ? d.brands.count(b._count.products) : d.brands.ask}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
