import { cache } from 'react'
import { prisma } from './db'
import { SHOW_PRICES } from './catalogOpen'

// Price pages for one brand, type and size: /tasaki/walltype/9000, and per system:
// /tasaki/walltype/inverter/9000, /tasaki/walltype/fixspeed/9000.
// Real capacities differ a little by model (8,500-10,000 are all sold as 9,000), so a size
// covers a range. 20,000 overlaps its neighbours on purpose: 20,500-22,500 units are sold as
// "24,000" but also answer a search for 20,000. Units of 70,000 BTU and more have no page.
const SIZES: [size: number, min: number, max: number][] = [
  [9000, 8000, 10499], [12000, 10500, 13999], [15000, 14000, 16499], [18000, 16500, 20399], [20000, 19500, 22500],
  [24000, 20400, 27999], [30000, 28000, 33199], [36000, 33200, 38999], [42000, 39000, 44999], [48000, 45000, 50999], [60000, 51000, 69999],
]
/** The name in the address; types not listed use their own slug (ceiling-floor, 4-way-cassette...). */
const TYPE_PATH: Record<string, string> = { 'wall-mounted': 'walltype' }

export type System = 'inverter' | 'fixspeed'
export type SizePage = { brand: string; brandName: string; type: string; size: number; system?: System }
export const typePath = (slug: string) => TYPE_PATH[slug] ?? slug
export const sizePath = (p: Pick<SizePage, 'brand' | 'type' | 'size' | 'system'>) => `/${[p.brand, typePath(p.type), p.system, p.size].filter(Boolean).join('/')}`
const systemOf = (inverter: boolean): System => (inverter ? 'inverter' : 'fixspeed')

/** Every brand + type + size with a retail price, and which systems it comes in. */
export const getSizePages = cache(async () => {
  const products = await prisma.product.findMany({
    where: { hidden: false },
    orderBy: [{ brand: { sortOrder: 'asc' } }, { type: { sortOrder: 'asc' } }],
    select: { inverter: true, brand: { select: { slug: true, name: true } }, type: { select: { slug: true } }, specs: { where: { pricePublic: { not: null } }, select: { btu: true } } },
  })
  const pages = new Map<string, SizePage & { systems: System[] }>()
  for (const p of products) for (const [size, min, max] of SIZES) {
    if (!p.specs.some((s) => s.btu >= min && s.btu <= max)) continue
    const page = { brand: p.brand.slug, brandName: p.brand.name, type: p.type.slug, size }
    const entry = pages.get(sizePath(page)) ?? { ...page, systems: [] }
    if (!entry.systems.includes(systemOf(p.inverter))) entry.systems.push(systemOf(p.inverter))
    pages.set(sizePath(page), entry)
  }
  return [...pages.values()].sort((a, b) => a.size - b.size)
})

/** Addresses for the sitemap and llms.txt. A system page repeats the main page when that is the only system, so it is left out. */
export const getIndexedSizePages = async (): Promise<SizePage[]> =>
  (await getSizePages()).flatMap(({ systems, ...p }) => [p, ...(systems.length > 1 ? systems.map((system) => ({ ...p, system })) : [])])

/** Reads /brand/[...path]. Null when the address is not a page. */
export const findSizePage = cache(async (brand: string, path: string) => {
  const parts = path.split('/')
  const system = parts.length === 3 ? (parts[1] as System) : undefined
  if (parts.length < 2 || parts.length > 3 || (system && system !== 'inverter' && system !== 'fixspeed')) return null
  const size = parts[parts.length - 1]
  if (!SIZES.some(([n]) => String(n) === size)) return null
  const page = (await getSizePages()).find((p) => p.brand === brand && typePath(p.type) === parts[0] && String(p.size) === size)
  if (!page || (system && !page.systems.includes(system))) return null
  const [, min, max] = SIZES.find(([n]) => n === page.size)!
  const units = await prisma.productSpec.findMany({
    where: { btu: { gte: min, lte: max }, pricePublic: { not: null }, product: { hidden: false, brand: { slug: brand }, type: { slug: page.type }, ...(system && { inverter: system === 'inverter' }) } },
    orderBy: SHOW_PRICES ? [{ pricePublic: 'asc' }, { unitModel: 'asc' }] : [{ product: { sortOrder: 'asc' } }, { btu: 'asc' }, { unitModel: 'asc' }],
    select: { id: true, btu: true, unitModel: true, pricePublic: true, product: { select: { slug: true, model: true, inverter: true, brand: { select: { slug: true } }, images: true, type: true } } },
  })
  if (!units.length) return null
  // price is null while prices are not shown
  // the system to name in the text: the one asked for, or the only one there is
  return { ...page, system, named: system ?? (page.systems.length === 1 ? page.systems[0] : undefined), units: units.map((u) => ({ ...u, price: SHOW_PRICES ? u.pricePublic : null })) }
})
