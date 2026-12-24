import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { prisma } from '@/lib/db'
import { getBrand, getBrandCatalog, getBrands } from '@/lib/catalog'
import { getPriceTiers } from '@/lib/priceTier'
import { compressorYears } from '@/lib/warranty'
import { getSizePages } from '@/lib/btu'
import { SizePageLinks } from '@/components/SizePageLinks'
import { PageHeader } from '@/components/PageHeader'
import { ProductCard } from '@/components/ProductCard'
import { QuoteForm } from '@/components/QuoteForm'
import { BrandLogo } from '@/components/BrandLogo'
import { StaffEditLink } from '@/components/StaffEditLink'
import { alternates, getDict, hasLocale, href, locales, pick, shortType } from '@/lib/i18n'

export const revalidate = 3600

export async function generateStaticParams() {
  const brands = await prisma.brand.findMany({ select: { slug: true } })
  return locales.flatMap((lang) => brands.map((b) => ({ lang, brand: b.slug })))
}

export async function generateMetadata({ params }: PageProps<'/[lang]/brands/[brand]'>): Promise<Metadata> {
  const { lang, brand: slug } = await params
  if (!hasLocale(lang)) return {}
  const brand = await getBrand(slug)
  if (!brand) return {}
  const t = getDict(lang).brands
  return {
    title: t.brandMetaTitle(brand.name),
    description: pick(lang, brand.description, brand.descriptionEn) || t.brandMetaDescription(brand.name),
    alternates: alternates(lang, `/brands/${brand.slug}`),
  }
}

const brandLink = (on: boolean) => `shrink-0 border px-3 py-1.5 transition ${on ? 'border-brand bg-brand font-semibold text-white' : 'border-rule text-ink hover:border-brand hover:text-brand'}`

export default async function BrandPage({ params }: PageProps<'/[lang]/brands/[brand]'>) {
  const { lang, brand: slug } = await params
  if (!hasLocale(lang)) notFound()
  const brand = await getBrand(slug)
  if (!brand) notFound()
  const d = getDict(lang)
  const t = d.brands
  const [types, allBrands, sizes, tiers] = await Promise.all([getBrandCatalog(brand.id), getBrands(), getSizePages(), getPriceTiers()])

  return (
    <>
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/brands'), label: d.nav.brands }, { href: href(lang, `/brands/${brand.slug}`), label: brand.name }]}
        eyebrow={pick(lang, brand.tagline, brand.taglineEn) || t.dealer} title={t.brandTitle(brand.name)} intro={pick(lang, brand.description, brand.descriptionEn) || undefined} />
      {types.length > 0 && (
        <div className="sticky top-16 z-30 border-b border-rule bg-page/95 backdrop-blur">
          {/* same two rows as the /products filter; here the brands are links to their own pages */}
          <nav aria-label={d.products.filter.brand} className="container-x flex items-center gap-1.5 overflow-x-auto pt-3 text-sm">
            <span className="mr-1 shrink-0 text-xs font-semibold uppercase tracking-wide text-muted">{d.products.filter.brand}</span>
            <Link href={href(lang, '/products')} className={brandLink(false)}>{d.products.filter.all}</Link>
            {allBrands.filter((b) => b._count.products > 0).map((b) => <Link key={b.slug} href={href(lang, `/brands/${b.slug}`)} aria-current={b.slug === brand.slug ? 'page' : undefined} className={brandLink(b.slug === brand.slug)}>{b.name}</Link>)}
          </nav>
          <nav aria-label={d.products.categoriesLabel} className="container-x flex gap-2 overflow-x-auto py-3 text-sm">
            {types.map((ty) => <a key={ty.slug} href={`#${ty.slug}`} className="shrink-0 border border-rule px-3 py-1.5 text-ink hover:border-brand hover:text-brand">{shortType(lang, ty.nameTh, ty.nameEn)}</a>)}
          </nav>
        </div>
      )}
      <div className="container-x py-10">
        <div className="mb-4 flex flex-wrap gap-2">
          <StaffEditLink to={`/admin/brands#${brand.slug}`}>✎ {lang === 'en' ? 'Edit brand' : 'แก้ไขแบรนด์'}</StaffEditLink>
          <StaffEditLink to={`/admin/products/new?brand=${brand.id}`}>+ {lang === 'en' ? `Add a ${brand.name} product` : `เพิ่มสินค้า ${brand.name}`}</StaffEditLink>
        </div>
        {brand.logo && (
          <span className="logo-tile mb-6 inline-flex rounded-xl border border-rule px-5 py-3"><BrandLogo name={brand.name} logo={brand.logo} slug={brand.slug} className="h-10 w-40" /></span>
        )}
        {types.map((ty) => (
          <section key={ty.slug} id={ty.slug} className="scroll-mt-44 py-6">
            <h2 className="text-2xl font-bold text-heading">{pick(lang, ty.nameTh, ty.nameEn)}</h2>
            {lang === 'th' && <p className="text-sm text-muted">{ty.nameEn}</p>}
            <div className="mt-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {ty.products.map((p) => <ProductCard key={p.id} lang={lang} {...p} typeSlug={ty.slug} brand={brand} tier={tiers[p.slug]} compressorYears={compressorYears(brand.slug, p.model)} />)}
            </div>
            <p className="mt-5 text-sm font-semibold text-heading">{d.sizePage.bySize}</p>
            <SizePageLinks lang={lang} items={sizes.filter((x) => x.brand === brand.slug && x.type === ty.slug)} label={(x) => `${x.size} BTU`} />
          </section>
        ))}
        <section id="quote" className="mt-10 grid gap-8 rounded-3xl border border-rule bg-card p-6 md:grid-cols-[1fr_1.4fr] md:p-10">
          <div>
            <h2 className="text-2xl font-bold text-heading">{types.length ? t.quoteTitle(brand.name) : t.quoteTitleEmpty(brand.name)}</h2>
            <p className="mt-2 text-muted">{t.quoteBody}</p>
          </div>
          <QuoteForm lang={lang} t={d.form} />
        </section>
      </div>
    </>
  )
}
