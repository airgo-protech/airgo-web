import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getBrands } from '@/lib/catalog'
import { PageHeader } from '@/components/PageHeader'
import { BrandLogo } from '@/components/BrandLogo'
import { StaffEditLink, cardEditCls } from '@/components/StaffEditLink'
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
          <div key={b.slug} className="relative flex">
          <StaffEditLink to={`/admin/brands#${b.slug}`} className={cardEditCls}>✎ {lang === 'en' ? 'Edit' : 'แก้ไข'}</StaffEditLink>
          <Link href={href(lang, `/brands/${b.slug}`)} className={`group flex-1 overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-0.5 hover:shadow-lg ${b.featured ? 'border-tasaki ring-2 ring-tasaki/30' : 'border-rule hover:border-brand'}`}>
            <div className="logo-tile grid h-36 place-items-center px-10">
              <BrandLogo name={b.name} logo={b.logo} slug={b.slug} className="h-14 w-full max-w-[200px] transition group-hover:scale-105" />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-rule p-5">
              <div>
                <p className="text-lg font-bold text-heading">{b.name}</p>
                <p className="text-sm text-muted">{b._count.products ? d.brands.count(b._count.products) : d.brands.ask}</p>
              </div>
              <span className="text-brand transition group-hover:translate-x-1" aria-hidden>→</span>
            </div>
          </Link>
          </div>
        ))}
      </div>
    </>
  )
}
