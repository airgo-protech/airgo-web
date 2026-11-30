import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { btuRange, formatBaht, formatBtu, getProduct, getProductSlugs, getRelated } from '@/lib/catalog'
import { SITE_URL, company } from '@/lib/site'
import { alternates, getDict, hasLocale, href, locales, pick, type Locale } from '@/lib/i18n'
import { Gallery } from '@/components/Gallery'
import { JsonLd } from '@/components/JsonLd'
import { ProductCard } from '@/components/ProductCard'
import { QuoteForm } from '@/components/QuoteForm'

export const revalidate = 3600

export async function generateStaticParams() {
  const slugs = await getProductSlugs()
  return locales.flatMap((lang) => slugs.map((p) => ({ lang, slug: p.slug })))
}

type P = NonNullable<Awaited<ReturnType<typeof getProduct>>>
// English pages have no translated catalog copy yet: build an accurate summary
// from the structured data instead of showing Thai text on an English page.
const describe = (lang: Locale, p: P) =>
  lang === 'en'
    ? p.descriptionEn || getDict('en').product.summary(p.brand.name, p.model, p.type.nameEn.toLowerCase(), btuRange(p.btu))
    : p.description

export async function generateMetadata({ params }: PageProps<'/[lang]/products/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params
  if (!hasLocale(lang)) return {}
  const p = await getProduct(slug)
  if (!p) return {}
  const t = getDict(lang).product
  const name = pick(lang, p.nameTh, p.nameEn)
  const title = t.metaTitle(p.brand.name, p.model, name, btuRange(p.btu))
  return {
    title,
    description: (describe(lang, p) || t.metaDescription(name, p.brand.name, p.model, btuRange(p.btu))).slice(0, 160),
    alternates: alternates(lang, `/products/${p.slug}`),
    openGraph: { title, images: p.images.slice(0, 1) },
  }
}

export default async function ProductPage({ params }: PageProps<'/[lang]/products/[slug]'>) {
  const { lang, slug } = await params
  if (!hasLocale(lang)) notFound()
  const p = await getProduct(slug)
  if (!p) notFound()
  const d = getDict(lang)
  const t = d.product
  const related = await getRelated(p.typeId, p.id)
  const name = pick(lang, p.nameTh, p.nameEn)
  const typeName = pick(lang, p.type.nameTh, p.type.nameEn)
  const description = describe(lang, p)
  const hasPrice = p.specs.some((s) => s.priceInstalled)
  const prices = p.specs.map((s) => s.priceInstalled).filter((n): n is number => !!n)
  const url = `${SITE_URL}${href(lang, `/products/${p.slug}`)}`

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: `${p.brand.name} ${p.model} ${name}`,
      model: p.model,
      brand: { '@type': 'Brand', name: p.brand.name },
      category: p.type.nameEn,
      description,
      image: p.images.map((i) => `${SITE_URL}${encodeURI(i)}`),
      url,
      inLanguage: lang,
      additionalProperty: p.specs.map((s) => ({ '@type': 'PropertyValue', name: `Cooling capacity ${s.unitModel}`, value: s.nominalCoolingBtu ?? s.btu, unitText: 'BTU/h' })),
      ...(prices.length && {
        offers: { '@type': 'AggregateOffer', priceCurrency: 'THB', lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length, seller: { '@id': `${SITE_URL}/#business` } },
      }),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: d.crumbsHome, item: `${SITE_URL}${href(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: d.brands.brandTitle(p.brand.name), item: `${SITE_URL}${href(lang, `/brands/${p.brand.slug}`)}` },
        { '@type': 'ListItem', position: 3, name: p.model, item: url },
      ],
    },
  ]

  return (
    <>
      <JsonLd data={ld} />
      <div className="container-x py-8">
        <nav aria-label="breadcrumb" className="text-sm text-muted">
          <Link href={href(lang, '/')} className="hover:text-brand">{d.crumbsHome}</Link> / <Link href={href(lang, `/brands/${p.brand.slug}`)} className="hover:text-brand">{d.brands.brandTitle(p.brand.name)}</Link> / <Link href={`${href(lang, `/brands/${p.brand.slug}`)}#${p.type.slug}`} className="hover:text-brand">{p.type.nameEn}</Link>
        </nav>
        <div className="mt-6 grid gap-10 md:grid-cols-2">
          <Gallery images={p.images} alt={`${p.brand.name} ${p.model}`} photoLabel={t.photo(0).replace(/\s*0$/, '')} />
          <div>
            <p className="eyebrow !text-tasaki">{p.brand.name} · {p.type.nameEn}</p>
            <h1 className="mt-2 text-3xl font-bold text-heading md:text-4xl">{p.model}</h1>
            <p className="mt-1 text-lg text-muted">{name}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-surface px-3 py-1 font-medium text-ink">{btuRange(p.btu)}</span>
              {p.inverter && <span className="rounded-full bg-tasaki px-3 py-1 font-semibold text-white">Inverter</span>}
              {p.solar && <span className="rounded-full bg-amber-500 px-3 py-1 font-semibold text-white">Solar Hybrid</span>}
            </div>
            {description && <div className="prose-th mt-6 text-ink/85"><p>{description}</p></div>}
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#quote" className="btn btn-primary">{t.askPrice}</a>
              <Link href={href(lang, '/products')} className="btn btn-ghost">{t.allProducts}</Link>
            </div>
            <p className="mt-4 text-sm text-muted">{t.trust(company.short)}</p>
          </div>
        </div>

        {p.specs.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-bold text-heading">{t.specsTitle(p.model)}</h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-rule bg-card">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-surface text-left text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t.cols.size}</th><th className="px-4 py-3 font-semibold">{t.cols.model}</th>
                    <th className="px-4 py-3 font-semibold">{t.cols.capacity}</th><th className="px-4 py-3 font-semibold">{t.cols.power}</th>
                    <th className="px-4 py-3 font-semibold">{t.cols.seer}</th><th className="px-4 py-3 font-semibold">{t.cols.label}</th>
                    {hasPrice && <th className="px-4 py-3 font-semibold">{t.cols.price}</th>}
                  </tr>
                </thead>
                <tbody>
                  {p.specs.map((s) => (
                    <tr key={s.id} className="border-t border-rule">
                      <td className="px-4 py-3 font-semibold text-heading">{formatBtu(s.btu)} BTU</td>
                      <td className="px-4 py-3">{s.unitModel || '–'}</td>
                      <td className="px-4 py-3">{s.nominalCoolingBtu ? formatBtu(s.nominalCoolingBtu) : '–'}</td>
                      <td className="px-4 py-3">{s.powerInputW ? formatBtu(s.powerInputW) : '–'}</td>
                      <td className="px-4 py-3">{s.seer ?? '–'}</td>
                      <td className="px-4 py-3 text-amber-500">{s.energyLabelStars ? '★'.repeat(s.energyLabelStars) : '–'}</td>
                      {hasPrice && <td className="px-4 py-3 font-semibold">{s.priceInstalled ? formatBaht(s.priceInstalled) : t.ask}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-muted">{t.specNote}</p>
          </section>
        )}

        <section id="quote" className="mt-14 grid scroll-mt-24 gap-8 rounded-3xl border border-rule bg-card p-6 md:grid-cols-[1fr_1.4fr] md:p-10">
          <div>
            <h2 className="text-2xl font-bold text-heading">{t.quoteTitle(p.model)}</h2>
            <p className="mt-2 text-muted">{t.quoteBody}</p>
          </div>
          <QuoteForm lang={lang} t={d.form} productSlug={p.slug} productLabel={`${p.brand.name} ${p.model}`} btuOptions={p.btu} />
        </section>

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-bold text-heading">{t.related}</h2>
            <p className="sr-only">{typeName}</p>
            <div className="mt-5 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
              {related.map((r) => <ProductCard key={r.id} lang={lang} {...r} brandName={p.brand.name} />)}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
