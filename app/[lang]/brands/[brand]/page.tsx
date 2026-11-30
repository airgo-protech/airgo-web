import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { prisma } from '@/lib/db'
import { getBrand, getBrandCatalog } from '@/lib/catalog'
import { PageHeader } from '@/components/PageHeader'
import { ProductCard } from '@/components/ProductCard'
import { QuoteForm } from '@/components/QuoteForm'
import { BrandLogo, DARK_LOGOS } from '@/components/BrandLogo'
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

export default async function BrandPage({ params }: PageProps<'/[lang]/brands/[brand]'>) {
  const { lang, brand: slug } = await params
  if (!hasLocale(lang)) notFound()
  const brand = await getBrand(slug)
  if (!brand) notFound()
  const d = getDict(lang)
  const t = d.brands
  const types = await getBrandCatalog(brand.id)
  const darkLogo = DARK_LOGOS[brand.slug]

  return (
    <>
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/brands'), label: d.nav.brands }, { href: href(lang, `/brands/${brand.slug}`), label: brand.name }]}
        eyebrow={pick(lang, brand.tagline, brand.taglineEn) || t.dealer} title={t.brandTitle(brand.name)} intro={pick(lang, brand.description, brand.descriptionEn) || undefined} />
      {types.length > 0 && (
        <nav aria-label={d.products.categoriesLabel} className="sticky top-16 z-30 border-b border-rule bg-page/95 backdrop-blur">
          <div className="container-x flex gap-2 overflow-x-auto py-3 text-sm">
            {types.map((ty) => <a key={ty.slug} href={`#${ty.slug}`} className="shrink-0 rounded-full border border-rule px-3 py-1.5 text-ink hover:border-brand hover:text-brand">{shortType(lang, ty.nameTh, ty.nameEn)}</a>)}
          </div>
        </nav>
      )}
      <div className="container-x py-10">
        {brand.logo && (
          <div className="mb-6">
            <span className={`inline-flex rounded-xl border border-rule bg-white px-5 py-3 ${darkLogo ? 'theme-light-only' : ''}`}><BrandLogo name={brand.name} logo={brand.logo} className="h-10 w-40" /></span>
            {darkLogo && <span className="theme-dark-only"><BrandLogo name={brand.name} logo={darkLogo} className="h-10 w-40" /></span>}
          </div>
        )}
        {types.map((ty) => (
          <section key={ty.slug} id={ty.slug} className="scroll-mt-32 py-6">
            <h2 className="text-2xl font-bold text-heading">{pick(lang, ty.nameTh, ty.nameEn)}</h2>
            {lang === 'th' && <p className="text-sm text-muted">{ty.nameEn}</p>}
            <div className="mt-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {ty.products.map((p) => <ProductCard key={p.id} lang={lang} {...p} brandName={brand.name} />)}
            </div>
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
