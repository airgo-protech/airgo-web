import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import tasakiSpecs from '@/data/tasaki-specs.json'
import { ProductForm } from '../ProductForm'

export const metadata = { title: 'สินค้า' }

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params

  if (id === 'new') {
    const [brands, types] = await Promise.all([
      prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
      prisma.productType.findMany({ orderBy: { sortOrder: 'asc' }, select: { id: true, nameTh: true, nameEn: true } }),
    ])
    return (
      <div className="max-w-6xl">
        <Link href="/admin/products" className="text-sm text-muted hover:text-brand">← สินค้าทั้งหมด</Link>
        <h1 className="mb-6 mt-2 text-2xl font-bold text-heading">เพิ่มสินค้าใหม่</h1>
        <ProductForm brands={brands} types={types.map((t) => ({ id: t.id, name: `${t.nameTh} (${t.nameEn})` }))} />
      </div>
    )
  }

  const p = await prisma.product.findUnique({ where: { id }, include: { brand: true, specs: { orderBy: [{ btu: 'asc' }, { unitModel: 'asc' }] } } })
  if (!p) notFound()
  const locked = p.slug in (tasakiSpecs as Record<string, unknown>)
  return (
    <div className="max-w-6xl">
      <Link href="/admin/products" className="text-sm text-muted hover:text-brand">← สินค้าทั้งหมด</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold text-heading">{p.brand.name} {p.model}</h1>
      <ProductForm p={p} locked={locked} />
    </div>
  )
}
