import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { ProductForm } from '../ProductForm'

export const metadata = { title: 'แก้ไขสินค้า' }

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const p = await prisma.product.findUnique({ where: { id: (await params).id }, include: { brand: true, specs: { orderBy: { btu: 'asc' } } } })
  if (!p) notFound()
  return (
    <div className="max-w-4xl">
      <Link href="/admin/products" className="text-sm text-muted hover:text-brand">← สินค้าทั้งหมด</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold text-heading">{p.brand.name} {p.model}</h1>
      <ProductForm p={p} />
    </div>
  )
}
