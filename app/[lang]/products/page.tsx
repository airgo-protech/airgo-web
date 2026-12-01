import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/PageHeader'
import { ProductCard } from '@/components/ProductCard'
import { CtaQuote } from '@/components/CtaQuote'
import { StaffEditLink } from '@/components/StaffEditLink'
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
    include: { products: { where: { hidden: false }, orderBy: [{ brand: { sortOrder: 'asc' } }, { sortOrder: 'asc' }], include: { brand: true } } },
  })
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/products'), label: d.nav.products }]} eyebrow={d.nav.products} title={t.title} intro={t.intro} />
      <div className="container-x pt-6"><StaffEditLink to="/admin/products/new">+ {lang === 'en' ? 'Add a product (any brand)' : 'เพิ่มสินค้า (ทุกแบรนด์)'}</StaffEditLink></div>
      <section className="container-x grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {t.points.map(([a, b]) => <div key={a} className="rounded-2xl border border-rule bg-card p-5"><p className="font-semibold text-heading">{a}</p><p className="mt-2 text-sm text-muted">{b}</p></div>)}
      </section>
      <nav aria-label={t.categoriesLabel} className="sticky top-16 z-30 border-y border-rule bg-page/95 backdrop-blur">
        <div className="container-x flex gap-2 overflow-x-auto py-3 text-sm">
          {types.map((ty) => <a key={ty.slug} href={`#${ty.slug}`} className="shrink-0 rounded-full border border-rule px-3 py-1.5 text-ink hover:border-brand hover:text-brand">{shortType(lang, ty.nameTh, ty.nameEn)}</a>)}
        </div>
      </nav>
      <div className="container-x py-6">
        {types.map((ty) => (
          <section key={ty.slug} id={ty.slug} className="scroll-mt-32 py-6">
            <h2 className="text-2xl font-bold text-heading">{pick(lang, ty.nameTh, ty.nameEn)}</h2>
            {lang === 'th' && <p className="text-sm text-muted">{ty.nameEn}</p>}
            <div className="mt-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {ty.products.map((p) => <ProductCard key={p.id} lang={lang} {...p} brandName={p.brand.name} />)}
            </div>
          </section>
        ))}
      </div>
      <CtaQuote lang={lang} kind="WHOLESALE" title={t.quoteTitle} body={t.quoteBody} />
    </>
  )
}
