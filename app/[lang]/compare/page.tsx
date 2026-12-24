import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/db'
import { btuRange, formatBtu } from '@/lib/catalog'
import { MAX_COMPARE, parseKey } from '@/lib/compare'
import { alternates, getDict, hasLocale, href, pick, shortType } from '@/lib/i18n'
import { PageHeader } from '@/components/PageHeader'
import { ComparePicker, type CatalogEntry } from '@/components/ComparePicker'
import { CompareTable, type CompareItem } from '@/components/CompareTable'

export async function generateMetadata({ params }: PageProps<'/[lang]/compare'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang).compare
  // the empty page is the canonical one; filled-in combinations aren't indexed separately
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(lang, '/compare') }
}

// This page reads searchParams so it renders per request; cache the catalogue so a
// visit doesn't wait on a (possibly cold) database. Admin edits clear it via revalidatePublic().
const getCompareData = unstable_cache(
  () => Promise.all([
    prisma.product.findMany({
      where: { hidden: false },
      orderBy: [{ type: { sortOrder: 'asc' } }, { brand: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
      include: { brand: true, type: true, specs: { orderBy: [{ btu: 'asc' }, { unitModel: 'asc' }] } },
    }),
    prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, select: { name: true, slug: true, logo: true } }),
  ]),
  ['compare-catalog'],
  { revalidate: 3600, tags: ['catalog'] },
)

export default async function ComparePage({ params, searchParams }: PageProps<'/[lang]/compare'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const d = getDict(lang)
  const t = d.compare
  const sp = await searchParams
  const keys = Array.from({ length: MAX_COMPARE }, (_, i) => parseKey(sp[`m${i + 1}`])).filter((k) => k !== null)

  const [products, allBrands] = await getCompareData()

  const phaseOf = (v: string) => { const ph = v.split('/')[1]; return ph === '1' ? t.phase1 : ph === '3' ? t.phase3 : '' }
  // per product: sizes with a variant index for BTUs that have several condensing units
  const catalog: CatalogEntry[] = products.filter((p) => p.specs.length).map((p) => {
    const seen = new Map<number, number>()
    const multi = new Set(p.specs.map((s) => s.btu).filter((b, i, a) => a.indexOf(b) !== i))
    return {
      slug: p.slug, model: p.model, brand: p.brand.name, type: shortType(lang, p.type.nameTh, p.type.nameEn),
      name: pick(lang, p.nameTh, p.nameEn), image: p.images[0] ?? '', range: btuRange(p.btu), inverter: p.inverter,
      sizes: p.specs.map((s) => {
        const variant = seen.get(s.btu) ?? 0
        seen.set(s.btu, variant + 1)
        const ph = multi.has(s.btu) ? phaseOf(s.outdoorPowerSourceVPhHz || s.powerSourceOverallVPhHz) : ''
        return { btu: s.btu, variant, label: `${formatBtu(s.btu)} BTU${ph ? ` · ${ph}` : ''}` }
      }),
    }
  })

  const brands = allBrands.map((b) => ({ name: b.name, slug: b.slug, logo: b.logo, count: catalog.filter((c) => c.brand === b.name).length }))

  const items: CompareItem[] = keys.flatMap((k) => {
    const p = products.find((x) => x.slug === k.slug)
    const spec = p?.specs.filter((s) => s.btu === k.btu)[k.variant]
    if (!p || !spec) return []
    // internal prices never leave the server (pricePublic and priceFull may)
    const { priceInstalled: _i, priceUnitOnly: _u, priceWholesale: _w, productId: _p, ...publicSpec } = spec
    const multi = p.specs.filter((s) => s.btu === k.btu).length > 1
    return [{
      slug: p.slug, href: href(lang, `/products/${p.slug}`), model: p.model, brand: p.brand.name,
      name: pick(lang, p.nameTh, p.nameEn), image: p.images[0] ?? '',
      phase: multi ? phaseOf(spec.outdoorPowerSourceVPhHz || spec.powerSourceOverallVPhHz) : '', spec: publicSpec,
    }]
  })

  return (
    <>
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/compare'), label: d.nav.compare }]} eyebrow={d.nav.compare} title={t.title} intro={t.intro} />
      <div className="container-x py-10">
        <ComparePicker catalog={catalog} brands={brands} selected={keys} t={{ slots: Array.from({ length: MAX_COMPARE }, (_, i) => t.slot(i + 1)), pickBrand: t.pickBrand, noModels: t.noModels, choose: t.choose, change: t.change, allTypes: t.allTypes, close: t.close, pickModel: t.pickModel, pickSize: t.pickSize, remove: t.remove, add: t.add, share: t.share, copied: t.copied }} />
        <div className="mt-8">
          {items.length >= 2 ? (
            <>
              <CompareTable items={items} lang={lang} t={{ onlyDiff: t.onlyDiff, viewProduct: t.viewProduct }} />
              <p className="mt-2 text-xs text-muted">{d.product.specNote}</p>
              <div className="mt-6 text-center"><Link href={`${href(lang, '/contact')}`} className="btn btn-primary">{t.quote}</Link></div>
            </>
          ) : (
            <p className="rounded-2xl border border-dashed border-rule p-10 text-center text-muted">{t.empty}</p>
          )}
        </div>
      </div>
    </>
  )
}
