import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import tasakiSpecs from '@/data/tasaki-specs.json'
import { ProductForm } from '../ProductForm'
import { safeReturn } from '@/lib/safeReturn'

export const metadata = { title: 'สินค้า' }

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ return?: string; brand?: string }> }) {
  await requireAdmin()
  const { id } = await params
  const sp = await searchParams
  const returnTo = safeReturn(sp.return) ?? undefined
  const back = <Link href={returnTo ?? '/admin/products'} className="text-sm text-muted hover:text-brand">{returnTo ? '← กลับไปหน้าเว็บ' : '← สินค้าทั้งหมด'}</Link>

  if (id === 'new') {
    const [brands, types] = await Promise.all([
      prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
      prisma.productType.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, nameTh: true, nameEn: true } }),
    ])
    return (
      <div className="max-w-6xl">
        {back}
        <h1 className="mb-6 mt-2 text-2xl font-bold text-heading">เพิ่มสินค้าใหม่</h1>
        <ProductForm brands={brands} types={types.map((t) => ({ id: t.id, name: `${t.nameTh} (${t.nameEn})` }))} returnTo={returnTo} brandId={Number(sp.brand) || undefined} />
      </div>
    )
  }

  const p = await prisma.product.findUnique({ where: { id }, include: { brand: true, specs: { orderBy: [{ btu: 'asc' }, { unitModel: 'asc' }] } } })
  if (!p) notFound()
  const locked = p.slug in (tasakiSpecs as Record<string, unknown>)
  return (
    <div className="max-w-6xl">
      {back}
      <h1 className="mb-6 mt-2 text-2xl font-bold text-heading">{p.brand.name} {p.model}</h1>
      <ProductForm p={p} locked={locked} returnTo={returnTo} />
    </div>
  )
}
