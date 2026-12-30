import Link from 'next/link'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { btuRange, formatBaht, formatBtu, getProduct, getProductByPath, getProductPaths, getRelated, publicSpec } from '@/lib/catalog'
import { SHOW_PRICES } from '@/lib/catalogOpen'
import { getPriceTiers } from '@/lib/priceTier'
import { defaultBtu, productPath } from '@/lib/productPath'
import { SITE_URL, company } from '@/lib/site'
import { alternates, getDict, hasLocale, href, locales, pick, shortType, type Locale } from '@/lib/i18n'
import { Gallery } from '@/components/Gallery'
import { JsonLd } from '@/components/JsonLd'
import { PriceList } from '@/components/PriceList'
import { ProductCard } from '@/components/ProductCard'
import { QuoteForm } from '@/components/QuoteForm'
import { SizeChoice } from '@/components/SizeChoice'
import { SpecTable, type PublicSpec } from '@/components/SpecTable'
import { PriceTierBadge } from '@/components/PriceTierBadge'
import { InstallNote } from '@/components/InstallNote'
import { BulkPriceNote } from '@/components/BulkPriceNote'
import { StaffEditLink } from '@/components/StaffEditLink'

export const revalidate = 3600

export async function generateStaticParams() {
  const products = await getProductPaths()
  return locales.flatMap((lang) => products.flatMap((p) => p.specs.map((s) => ({ lang, path: productPath(p, s.btu).split('/').slice(2) }))))
}

type P = NonNullable<Awaited<ReturnType<typeof getProduct>>>
// English pages have no translated catalog copy yet: build an accurate summary
// from the structured data instead of showing Thai text on an English page.
const describe = (lang: Locale, p: P) =>
  lang === 'en'
    ? p.descriptionEn || getDict('en').product.summary(p.brand.name, p.model, p.type.nameEn.toLowerCase(), btuRange(p.btu))
    : p.description

/** The product and size an address names. Every other address of the product leads to its cheapest size,
 *  the old /products/<slug> for good. */
async function find(lang: Locale, path: string[]) {
  const p = path.length === 1 ? await getProduct(path[0]) : path.length <= 4 ? await getProductByPath(path[0], path[1]) : null
  if (!p) notFound()
  const at = `/${['products', ...path].join('/')}`
  const units = p.specs.filter((s) => productPath(p, s.btu) === at)
  if (!units.length && (p.specs.length || productPath(p) !== at)) {
    const to = href(lang, productPath(p, defaultBtu(p.specs)))
    if (path.length === 1) permanentRedirect(to)
    redirect(to)
  }
  units.sort((a, b) => (a.pricePublic ?? Infinity) - (b.pricePublic ?? Infinity))
  return { p, at, btu: units[0]?.btu, units }
}
/** "Tasaki FWEE-I-AF1M ติดผนัง Inverter 9,000 BTU" */
const sizeName = (lang: Locale, p: P, btu: number) =>
  `${p.brand.name} ${p.model} ${shortType(lang, p.type.nameTh, p.type.nameEn)} ${getDict(lang).sizePage.systems[p.inverter ? 'inverter' : 'fixspeed']} ${formatBtu(btu)} BTU`

export async function generateMetadata({ params }: PageProps<'/[lang]/products/[...path]'>): Promise<Metadata> {
  const { lang, path } = await params
  if (!hasLocale(lang)) return {}
  const { p, at, btu, units } = await find(lang, path)
  const t = getDict(lang).product
  const name = pick(lang, p.nameTh, p.nameEn)
  const title = btu ? getDict(lang).sizePage.title(sizeName(lang, p, btu)) : t.metaTitle(p.brand.name, p.model, name, btuRange(p.btu))
  const price = SHOW_PRICES ? units[0]?.pricePublic : null
  return {
    title,
    description: btu && price != null ? t.sizeDescription(sizeName(lang, p, btu), formatBaht(price), units[0].unitModel) : (describe(lang, p) || t.metaDescription(name, p.brand.name, p.model, btuRange(p.btu))).slice(0, 160),
    alternates: alternates(lang, at),
    openGraph: { title, images: p.images.slice(0, 1) },
  }
}

export default async function ProductPage({ params }: PageProps<'/[lang]/products/[...path]'>) {
  const { lang, path } = await params
  if (!hasLocale(lang)) notFound()
  const { p, at, btu, units } = await find(lang, path)
  const d = getDict(lang)
  const t = d.product
  const tiers = await getPriceTiers()
  const related = await getRelated(p.typeId, p.id, p.brandId)
  const name = pick(lang, p.nameTh, p.nameEn)
  const typeName = pick(lang, p.type.nameTh, p.type.nameEn)
  const description = describe(lang, p)
  // Only pricePublic and priceFull are for customers, and only while SHOW_PRICES is on: strip the rest before anything reaches the client component.
  const publicSpecs: PublicSpec[] = p.specs.map(publicSpec)
  const url = `${SITE_URL}${href(lang, at)}`

  // This size's offers (one per unit) at the retail price. priceFull stays out: a crossed-out price is not an offer.
  const offers = units.flatMap((s) => !SHOW_PRICES || s.pricePublic == null ? [] : [{ '@type': 'Offer', name: `${p.brand.name} ${s.unitModel} ${s.btu.toLocaleString('en-US')} BTU`, price: s.pricePublic, priceCurrency: 'THB', url, seller: { '@id': `${SITE_URL}/#business` } }])
  const prices = offers.map((o) => o.price)

  // the other sizes of the model, each on its own address
  const sizes = [...new Set(p.specs.map((s) => s.btu))]
  const groupUrl = `${SITE_URL}${href(lang, productPath(p, sizes[0]))}`
  const ld = [
    ...(btu ? [{
      '@context': 'https://schema.org',
      '@type': 'ProductGroup',
      '@id': `${groupUrl}#sizes`,
      productGroupID: p.slug,
      name: `${p.brand.name} ${p.model} ${name}`,
      brand: { '@type': 'Brand', name: p.brand.name },
      variesBy: ['https://schema.org/size'],
      hasVariant: sizes.filter((b) => b !== btu).map((b) => ({ url: `${SITE_URL}${href(lang, productPath(p, b))}` })),
    }] : []),
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: btu ? sizeName(lang, p, btu) : `${p.brand.name} ${p.model} ${name}`,
      ...(btu && { size: `${formatBtu(btu)} BTU`, mpn: units[0].unitModel, isVariantOf: { '@id': `${groupUrl}#sizes` } }),
      model: p.model,
      brand: { '@type': 'Brand', name: p.brand.name },
      category: p.type.nameEn,
      description,
      image: p.images.map((i) => `${SITE_URL}${encodeURI(i)}`),
      url,
      inLanguage: lang,
      additionalProperty: units.map((s) => ({ '@type': 'PropertyValue', name: `Cooling capacity ${s.unitModel}`, value: s.nominalCoolingBtu ?? s.btu, unitText: 'BTU/h' })),
      ...(offers.length > 0 && { offers: offers.length === 1 ? offers[0] : { '@type': 'AggregateOffer', priceCurrency: 'THB', lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: offers.length, offers } }),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: d.crumbsHome, item: `${SITE_URL}${href(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: d.brands.brandTitle(p.brand.name), item: `${SITE_URL}${href(lang, `/brands/${p.brand.slug}`)}` },
        { '@type': 'ListItem', position: 3, name: btu ? `${p.model} ${formatBtu(btu)} BTU` : p.model, item: url },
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
        <SizeChoice key={at} btu={btu} sizes={p.specs.map((s) => ({ id: s.id, btu: s.btu }))}>
        <div className="mt-6 grid gap-10 md:grid-cols-2">
          <Gallery images={p.images} alt={`${p.brand.name} ${p.model}`} photoLabel={t.photo(0).replace(/\s*0$/, '')} />
          <div>
            <p className="eyebrow eyebrow-blue">{p.brand.name} · {p.type.nameEn}</p>
            <h1 className="mt-2 text-3xl font-bold text-heading md:text-4xl">{p.model}</h1>
            <p className="mt-1 text-lg text-muted">{name}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              {tiers[p.slug] && <PriceTierBadge tier={tiers[p.slug]} lang={lang} brand={p.brand.name} className="h-7 w-auto" />}
              <span className="slant bg-surface px-3 py-1 font-medium text-ink">{btuRange(p.btu)}</span>
              {p.inverter && <span className="slant bg-tasaki px-3 py-1 font-semibold text-white">Inverter</span>}
            </div>
            <PriceList specs={publicSpecs} en={lang === 'en'} showPrices={SHOW_PRICES} labels={{ price: d.priceRetail, full: d.priceFull, ask: d.askPrice }} />
            <InstallNote t={d.install} />
            <BulkPriceNote t={d.bulk} />
            {description && <div className="prose-th mt-6 text-ink/85"><p>{description}</p></div>}
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#quote" className="btn btn-primary">{t.askPrice}</a>
              {p.specs[0] && <Link href={`${href(lang, '/compare')}?m1=${p.slug}:${btu ?? p.specs[0].btu}:0`} className="btn btn-ghost">⇄ {d.compare.compareThis}</Link>}
              <Link href={href(lang, '/products')} className="btn btn-ghost">{t.allProducts}</Link>
            </div>
            <p className="mt-4 text-sm text-muted">{t.trust(company.short)}</p>
            <div className="mt-4"><StaffEditLink to={`/admin/products/${p.id}`}>✎ {lang === 'en' ? 'Edit product / set prices' : 'แก้ไขสินค้า / ตั้งราคา'}</StaffEditLink></div>
          </div>
        </div>

        <SpecTable specs={publicSpecs} lang={lang} title={t.specsTitle(p.model)} note={t.specNote} />
        </SizeChoice>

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
              {related.map((r) => <ProductCard key={r.id} lang={lang} {...r} typeSlug={p.type.slug} tier={tiers[r.slug]} />)}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
