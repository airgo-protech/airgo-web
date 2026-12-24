import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { cardSpecs } from '@/lib/catalog'
import { getPriceTiers } from '@/lib/priceTier'
import { compressorYears } from '@/lib/warranty'
import { PageHeader } from '@/components/PageHeader'
import { ProductCard } from '@/components/ProductCard'
import { CtaQuote } from '@/components/CtaQuote'
import { BulkPriceNote } from '@/components/BulkPriceNote'
import { StaffEditLink } from '@/components/StaffEditLink'
import { ProductFilter } from '@/components/ProductFilter'
import { alternates, getDict, hasLocale, href, pick, shortType } from '@/lib/i18n'

export const revalidate = 3600

export async function generateMetadata({ params }: PageProps<'/[lang]/products'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang).products
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(lang, '/products') }
}

export default async function ProductsPage({ params }: PageProps<'/[lang]/products'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const d = getDict(lang)
  const t = d.products
  const types = await prisma.productType.findMany({
    where: { products: { some: { hidden: false } } },
    orderBy: { sortOrder: 'asc' },
    include: { products: { where: { hidden: false }, orderBy: [{ brand: { sortOrder: 'asc' } }, { sortOrder: 'asc' }], include: { brand: true, specs: cardSpecs } } },
  })
  const tiers = await getPriceTiers()
  // brands that have products on this page, in brand order
  const brands = [...new Map(types.flatMap((ty) => ty.products.map((p) => p.brand)).sort((a, b) => a.sortOrder - b.sortOrder).map((b) => [b.slug, { slug: b.slug, name: b.name }])).values()]
  return (
    <>
      <PageHeader compact lang={lang} crumbs={[{ href: href(lang, '/products'), label: d.nav.products }]} eyebrow={d.nav.products} title={t.title} intro={t.intro} />
      <div className="container-x not-empty:pt-6"><StaffEditLink to="/admin/products/new">+ {lang === 'en' ? 'Add a product (any brand)' : 'เพิ่มสินค้า (ทุกแบรนด์)'}</StaffEditLink></div>
      <ProductFilter brands={brands} rootId="product-list" t={t.filter}>
        <nav aria-label={t.categoriesLabel}>
          <div className="container-x flex gap-2 overflow-x-auto py-3 text-sm">
            {types.map((ty) => <a key={ty.slug} data-pf-nav={ty.slug} href={`#${ty.slug}`} className="shrink-0 border border-rule px-3 py-1.5 text-ink hover:border-brand hover:text-brand">{shortType(lang, ty.nameTh, ty.nameEn)}</a>)}
          </div>
        </nav>
      </ProductFilter>
      <div id="product-list" className="container-x scroll-mt-44 pb-6">
        <BulkPriceNote slim t={d.bulk} />
        {types.map((ty) => (
          <section key={ty.slug} id={ty.slug} data-pf-section className="scroll-mt-44 py-6">
            <h2 className="text-2xl font-bold text-heading">{pick(lang, ty.nameTh, ty.nameEn)}</h2>
            {lang === 'th' && <p className="text-sm text-muted">{ty.nameEn}</p>}
            <div className="mt-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {ty.products.map((p) => <div key={p.id} data-pf-brand={p.brand.slug} data-pf-inv={p.inverter ? '1' : '0'} className="grid"><ProductCard lang={lang} {...p} typeSlug={ty.slug} tier={tiers[p.slug]} compressorYears={compressorYears(p.brand.slug, p.model)} /></div>)}
            </div>
          </section>
        ))}
      </div>
      <section className="container-x grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {t.points.map(([a, b]) => <div key={a} className="rounded-2xl border border-rule bg-card p-5"><p className="font-semibold text-heading">{a}</p><p className="mt-2 text-sm text-muted">{b}</p></div>)}
      </section>
      <CtaQuote belowBar lang={lang} kind="WHOLESALE" title={t.quoteTitle} body={t.quoteBody} />
    </>
  )
}
