'use server'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { revalidatePublic } from '@/lib/revalidate'

export type ProductState = { error?: string }
const s = (f: FormData, k: string, max = 300) => String(f.get(k) ?? '').trim().slice(0, max)
const price = (v: FormDataEntryValue | null) => {
  const n = parseInt(String(v ?? '').replace(/[^\d]/g, ''), 10)
  return Number.isFinite(n) && n > 0 ? n : null
}

export async function saveProduct(id: string, _: ProductState, f: FormData): Promise<ProductState> {
  await requireAdmin()
  const nameTh = s(f, 'nameTh', 200)
  if (!nameTh) return { error: 'กรุณากรอกชื่อสินค้า' }
  const images = f.getAll('images').map(String).filter((u) => u.startsWith('/') || u.startsWith('https://')).slice(0, 20)
  const specs = await prisma.productSpec.findMany({ where: { productId: id }, select: { id: true } })
  await prisma.$transaction([
    prisma.product.update({
      where: { id },
      data: {
        nameTh, nameEn: s(f, 'nameEn', 200), description: s(f, 'description', 4000), descriptionEn: s(f, 'descriptionEn', 4000),
        hidden: f.get('hidden') === 'on', featured: f.get('featured') === 'on', images,
      },
    }),
    ...specs.map((sp) => prisma.productSpec.update({
      where: { id: sp.id },
      data: { priceInstalled: price(f.get(`installed_${sp.id}`)), priceUnitOnly: price(f.get(`unit_${sp.id}`)), priceWholesale: price(f.get(`wholesale_${sp.id}`)) },
    })),
  ])
  revalidatePublic()
  redirect('/admin/products?saved=1')
}

export async function toggleHidden(id: string) {
  await requireAdmin()
  const p = await prisma.product.findUniqueOrThrow({ where: { id }, select: { hidden: true } })
  await prisma.product.update({ where: { id }, data: { hidden: !p.hidden } })
  revalidatePublic()
}
