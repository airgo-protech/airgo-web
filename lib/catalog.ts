import { prisma } from './db'

export const getBrands = () => prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, include: { _count: { select: { products: { where: { hidden: false } } } } } })

export const getBrand = (slug: string) => prisma.brand.findUnique({ where: { slug } })

export const getBrandCatalog = (brandId: number) =>
  prisma.productType.findMany({
    where: { products: { some: { brandId, hidden: false } } },
    orderBy: { sortOrder: 'asc' },
    include: { products: { where: { brandId, hidden: false }, orderBy: { sortOrder: 'asc' } } },
  })

export const getProduct = (slug: string) =>
  prisma.product.findFirst({
    where: { slug, hidden: false },
    include: { brand: true, type: true, specs: { orderBy: [{ btu: 'asc' }, { unitModel: 'asc' }] } },
  })

export const getProductSlugs = () => prisma.product.findMany({ where: { hidden: false }, select: { slug: true, updatedAt: true } })

export const getRelated = (typeId: number, excludeId: string) =>
  prisma.product.findMany({ where: { typeId, hidden: false, NOT: { id: excludeId } }, take: 4, orderBy: { sortOrder: 'asc' } })

export const getFeaturedProducts = (take = 8) =>
  prisma.product.findMany({ where: { hidden: false, brand: { featured: true } }, orderBy: { sortOrder: 'asc' }, take, include: { type: true } })

export const getProjects = () => prisma.project.findMany({ orderBy: { sortOrder: 'asc' } })

export const formatBtu = (n: number) => n.toLocaleString('en-US')
export const btuRange = (btu: number[]) =>
  btu.length ? (btu.length === 1 ? `${formatBtu(btu[0])} BTU` : `${formatBtu(Math.min(...btu))}–${formatBtu(Math.max(...btu))} BTU`) : ''
export const formatBaht = (n: number) => `฿${n.toLocaleString('en-US')}`
