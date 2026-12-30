import { cache } from 'react'
import type { Prisma } from '@/generated/prisma/client'
import { prisma } from './db'
import { SHOW_PRICES } from './catalogOpen'
import { projects as seedProjects } from '@/data/projects'

type InternalPrice = 'priceInstalled' | 'priceUnitOnly' | 'priceWholesale'
/** A size without its internal prices (nor the public ones while SHOW_PRICES is off): the only form that may be passed to a public client component.
 *  Cost and competitor prices are not even loaded: see `omit` in lib/db.ts. */
export function publicSpec<T extends Record<InternalPrice | 'pricePublic' | 'priceFull', number | null> & { productId: string }>(spec: T): Omit<T, InternalPrice | 'productId'> {
  const { priceInstalled: _i, priceUnitOnly: _u, priceWholesale: _w, productId: _p, ...rest } = spec
  return SHOW_PRICES ? rest : { ...rest, pricePublic: null, priceFull: null }
}

/** Include for product cards: just the public prices of each size. */
export const cardSpecs = { select: { btu: true, pricePublic: true, priceFull: true } } as const

/** Cheapest size's public price, with its full price when that is higher. Null when no size has a price, or prices are not shown. */
export const lowestPrice = (specs: { pricePublic: number | null; priceFull: number | null }[]) => {
  if (!SHOW_PRICES) return null
  let low: { price: number; full: number | null } | null = null
  for (const s of specs) {
    if (s.pricePublic == null || (low && s.pricePublic >= low.price)) continue
    low = { price: s.pricePublic, full: s.priceFull != null && s.priceFull > s.pricePublic ? s.priceFull : null }
  }
  return low
}

export const getBrands = () => prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, include: { _count: { select: { products: { where: { hidden: false } } } } } })

export const getBrand = (slug: string) => prisma.brand.findUnique({ where: { slug } })

export const getBrandCatalog = (brandId: number) =>
  prisma.productType.findMany({
    where: { products: { some: { brandId, hidden: false } } },
    orderBy: { sortOrder: 'asc' },
    include: { products: { where: { brandId, hidden: false }, orderBy: { sortOrder: 'asc' }, include: { specs: cardSpecs } } },
  })

const productDetail = { brand: true, type: true, specs: { orderBy: [{ btu: 'asc' }, { unitModel: 'asc' }] } } satisfies Prisma.ProductInclude

export const getProduct = cache(async (slug: string) => await prisma.product.findFirst({ where: { slug, hidden: false }, include: productDetail }))

/** By the brand and model in a product page's address (see modelPath). */
export const getProductByPath = cache(async (brand: string, model: string) =>
  await prisma.product.findFirst({ where: { slug: { in: [model, `${brand}-${model}`] }, brand: { slug: brand }, hidden: false }, include: productDetail }))

export const getProductPaths = () => prisma.product.findMany({ where: { hidden: false }, select: { slug: true, inverter: true, updatedAt: true, brand: { select: { slug: true } }, specs: { select: { btu: true }, distinct: ['btu'] } } })

/** Other models of the same type: the same brand's first, then other brands. */
export async function getRelated(typeId: number, excludeId: string, brandId: number) {
  const where = { typeId, hidden: false, id: { not: excludeId } }
  const include = { brand: true, specs: cardSpecs } as const
  const same = await prisma.product.findMany({ where: { ...where, brandId }, take: 4, orderBy: { sortOrder: 'asc' }, include })
  if (same.length >= 4) return same
  const others = await prisma.product.findMany({ where: { ...where, brandId: { not: brandId } }, take: 4 - same.length, orderBy: [{ brand: { sortOrder: 'asc' } }, { sortOrder: 'asc' }], include })
  return [...same, ...others]
}

const popularOrder = [{ brand: { sortOrder: 'asc' } }, { sortOrder: 'asc' }] as const

/** Home page "popular" picks: products starred in admin (any brand). Until anything is
 *  starred, fall back to the first models of the catalogue so the section is never empty. */
export async function getPopularProducts(take = 8) {
  const include = { brand: true, type: true } as const
  const starred = await prisma.product.findMany({ where: { hidden: false, featured: true }, orderBy: [...popularOrder], take, include })
  return starred.length ? starred : prisma.product.findMany({ where: { hidden: false }, orderBy: [...popularOrder], take, include })
}

export async function getProjects() {
  const rows = await prisma.project.findMany({ orderBy: { sortOrder: 'asc' } })
  if (process.env.NODE_ENV !== 'development') return rows
  // `next dev` only: preview projects from data/projects.ts that the seed has not
  // inserted yet (it runs on deploy), without writing to the database.
  const known = new Set(rows.map((r) => r.slug))
  const pending = seedProjects
    .map((p, i) => ({ ...p, yearBe: p.yearBe ?? null, id: `preview-${p.slug}`, sortOrder: p.sortOrder ?? i, createdAt: new Date() }))
    .filter((p) => !known.has(p.slug))
  return [...rows, ...pending].sort((x, y) => x.sortOrder - y.sortOrder)
}

export const formatBtu = (n: number) => n.toLocaleString('en-US')
export const btuRange = (btu: number[]) =>
  btu.length ? (btu.length === 1 ? `${formatBtu(btu[0])} BTU` : `${formatBtu(Math.min(...btu))}–${formatBtu(Math.max(...btu))} BTU`) : ''
export const formatBaht = (n: number) => `฿${n.toLocaleString('en-US')}`
