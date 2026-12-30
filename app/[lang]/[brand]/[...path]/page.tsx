import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { formatBaht } from '@/lib/catalog'
import { findSizePage, getSizePages, sizePath, type SizePage, type System } from '@/lib/btu'
import { defaultBtu, productPath } from '@/lib/productPath'
import { SITE_URL } from '@/lib/site'
import { alternates, getDict, hasLocale, href, locales, pick, shortType, type Locale } from '@/lib/i18n'
import { BulkPriceNote } from '@/components/BulkPriceNote'
import { InstallNote } from '@/components/InstallNote'
import { CtaQuote } from '@/components/CtaQuote'
import { JsonLd } from '@/components/JsonLd'
import { PageHeader } from '@/components/PageHeader'
import { SizePageLinks } from '@/components/SizePageLinks'

export const revalidate = 3600

export async function generateStaticParams() {
  const pages = await getSizePages()
  return locales.flatMap((lang) => pages.flatMap((p) => [undefined, ...p.systems].map((system) => {
    const [brand, ...path] = sizePath({ ...p, system }).slice(1).split('/')
    return { lang, brand, path }
  })))
}

type Found = NonNullable<Awaited<ReturnType<typeof findSizePage>>>
const fromPrice = (p: Found) => (p.units[0].price == null ? null : formatBaht(p.units[0].price))
const modelCount = (p: Found) => new Set(p.units.map((u) => u.product.slug)).size
/** "Tasaki ติดผนัง Inverter 9000 BTU" */
const nameOf = (lang: Locale, p: Found, system: System | undefined = p.named) => {
  const type = p.units[0].product.type
  return [p.brandName, shortType(lang, type.nameTh, type.nameEn), system && getDict(lang).sizePage.systems[system], p.size, 'BTU'].filter(Boolean).join(' ')
}

export async function generateMetadata({ params }: PageProps<'/[lang]/[brand]/[...path]'>): Promise<Metadata> {
  const { lang, brand, path } = await params
  const p = hasLocale(lang) ? await findSizePage(brand, path.join('/')) : null
  if (!hasLocale(lang) || !p) return {}
  const t = getDict(lang).sizePage
  return {
    title: t.title(nameOf(lang, p)),
    description: t.metaDescription(nameOf(lang, p), fromPrice(p), modelCount(p)),
    // a system page that lists the same units as the main page points search engines there
    alternates: alternates(lang, sizePath(p.systems.length > 1 ? p : { ...p, system: undefined })),
  }
}

export default async function SizePricePage({ params }: PageProps<'/[lang]/[brand]/[...path]'>) {
  const { lang, brand, path } = await params
  if (!hasLocale(lang)) notFound()
  const p = await findSizePage(brand, path.join('/'))
  if (!p) notFound()
  const d = getDict(lang)
  const t = d.sizePage
  const { type } = p.units[0].product
  const name = nameOf(lang, p)
  const typeName = pick(lang, type.nameTh, type.nameEn)
  const models = [...new Map(p.units.map((u) => [u.product.slug, u.product])).values()]
  const crumbs = [
    { href: href(lang, `/brands/${brand}`), label: d.brands.brandTitle(p.brandName) },
    { href: `${href(lang, `/brands/${brand}`)}#${type.slug}`, label: shortType(lang, type.nameTh, type.nameEn) },
    { href: href(lang, sizePath(p)), label: `${p.size} BTU` },
  ]
  // a size that comes in several units (1-phase / 3-phase) also says which one
  const linkToUnit = (u: Found['units'][number]) => `${href(lang, productPath(u.product, u.btu))}${p.units.some((x) => x !== u && x.product.slug === u.product.slug && x.btu === u.btu) ? `?unit=${u.id}` : ''}`
  const all = await getSizePages()
  // keep the chosen system when the other page has it too
  const linkTo = ({ systems, ...x }: (typeof all)[number]): SizePage => ({ ...x, system: p.system && systems.length > 1 && systems.includes(p.system) ? p.system : undefined })
  const fits = (x: (typeof all)[number]) => x.type === p.type && (!p.system || x.systems.includes(p.system))
  const otherSizes = all.filter((x) => fits(x) && x.brand === brand && x.size !== p.size).map(linkTo)
  const otherBrands = all.filter((x) => fits(x) && x.brand !== brand && x.size === p.size).map(linkTo)

  return (
    <>
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'ItemList', name: t.title(name), numberOfItems: models.length, itemListElement: models.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: `${p.brandName} ${m.model}`, url: `${SITE_URL}${href(lang, productPath(m, defaultBtu(p.units.filter((u) => u.product.slug === m.slug))))}` })) },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ href: href(lang, '/'), label: d.crumbsHome }, ...crumbs].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: `${SITE_URL}${c.href}` })) },
      ]} />
      <PageHeader compact lang={lang} crumbs={crumbs} title={t.title(name)} intro={t.intro(name, modelCount(p), fromPrice(p))} />
      <div className="container-x py-6">
        {p.systems.length > 1 && (
          <nav aria-label={d.products.filter.system} className="mb-5 flex flex-wrap gap-1.5 text-sm">
            {[undefined, ...(['inverter', 'fixspeed'] as const)].map((system) => (
              <Link key={system ?? 'all'} href={href(lang, sizePath({ ...p, system }))} aria-current={system === p.system ? 'page' : undefined}
                className={`border px-3 py-1.5 ${system === p.system ? 'border-brand bg-brand font-semibold text-white' : 'border-rule text-ink hover:border-brand hover:text-brand'}`}>{system ? t.systems[system] : d.products.filter.all}</Link>
            ))}
          </nav>
        )}
        <h2 className="text-2xl font-bold text-heading">{typeName}</h2>
        <ul className="mt-4 divide-y divide-rule border border-rule bg-card">
          {p.units.map((u) => (
            <li key={u.id}>
              <Link href={linkToUnit(u)} className="group flex items-center gap-3 p-3 md:gap-5">
                <span className="stage relative h-16 w-20 shrink-0 md:h-20 md:w-28">{u.product.images[0] && <Image unoptimized src={u.product.images[0]} alt={`${p.brandName} ${u.product.model}`} fill sizes="112px" className="object-contain p-1.5" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-heading group-hover:text-brand">{p.brandName} {u.product.model}</span>
                  <span className="block break-words text-xs text-muted">{u.unitModel}</span>
                  <span className="block text-sm text-ink">{u.btu.toLocaleString('en-US')} BTU · {t.systems[u.product.inverter ? 'inverter' : 'fixspeed']}</span>
                </span>
                {u.price == null
                  ? <strong className="shrink-0 text-sm text-brand">{d.askPrice} →</strong>
                  : <span className="shrink-0 text-right"><span className="block text-xs text-muted">{d.priceRetail}</span><strong className="text-lg text-brand">{formatBaht(u.price)}</strong></span>}
              </Link>
            </li>
          ))}
        </ul>
        <InstallNote t={d.install} />
        <BulkPriceNote t={d.bulk} />
        <p className="mt-4 text-sm text-muted">{t.note}</p>
        {otherSizes.length > 0 && <><h2 className="mt-8 text-xl font-bold text-heading">{t.otherSizes(p.brandName)}</h2><SizePageLinks lang={lang} items={otherSizes} label={(x) => `${x.size} BTU`} /></>}
        {otherBrands.length > 0 && <><h2 className="mt-8 text-xl font-bold text-heading">{t.otherBrands(p.size)}</h2><SizePageLinks lang={lang} items={otherBrands} label={(x) => `${x.brandName} ${x.size} BTU`} /></>}
      </div>
      <CtaQuote lang={lang} kind="INSTALL" title={t.quoteTitle(name)} body={d.brands.quoteBody} />
    </>
  )
}
