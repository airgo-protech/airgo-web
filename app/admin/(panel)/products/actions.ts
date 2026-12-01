'use server'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { revalidatePublic } from '@/lib/revalidate'
import { safeReturn } from '@/lib/safeReturn'
import { parseSpecValue, SPEC_FIELDS } from '@/lib/specFields'
import tasakiSpecs from '@/data/tasaki-specs.json'

export type ProductState = { error?: string }
const s = (f: FormData, k: string, max = 300) => String(f.get(k) ?? '').trim().slice(0, max)
const price = (v: FormDataEntryValue | null) => {
  const n = parseInt(String(v ?? '').replace(/[^\d]/g, ''), 10)
  return Number.isFinite(n) && n > 0 ? n : null
}
const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70)

/** Catalog fields of these products are synced from the factory feed on deploy. (Not exported: every export of a 'use server' file becomes a callable endpoint.) */
const isSynced = async (slug: string) => slug in (tasakiSpecs as Record<string, unknown>)

export async function saveProduct(id: string | null, _: ProductState, f: FormData): Promise<ProductState> {
  await requireAdmin()
  const nameTh = s(f, 'nameTh', 200)
  const model = s(f, 'model', 80)
  if (!nameTh) return { error: 'กรุณากรอกชื่อสินค้า' }
  const existing = id ? await prisma.product.findUnique({ where: { id }, select: { slug: true } }) : null
  if (id && !existing) return { error: 'ไม่พบสินค้านี้' }
  const locked = existing ? await isSynced(existing.slug) : false

  // ── size columns ──
  const keys = f.getAll('specKeys').map(String).slice(0, 40)
  const cols: { key: string; btu: number; unitModel: string; prices: Record<string, number | null>; tech: Record<string, string | number | null> }[] = []
  for (const key of keys) {
    const get = (field: string) => String(f.get(`spec[${key}][${field}]`) ?? '')
    const btu = parseInt(get('btu').replace(/[^\d]/g, ''), 10)
    if (!Number.isFinite(btu) || btu <= 0) return { error: 'กรุณากรอกขนาด BTU ให้ครบทุกคอลัมน์' }
    const tech: Record<string, string | number | null> = {}
    if (!locked || key.startsWith('new-')) for (const fd of SPEC_FIELDS) tech[fd.key] = parseSpecValue(fd.kind, get(fd.key))
    cols.push({
      key, btu, unitModel: get('unitModel').trim().slice(0, 120), tech,
      prices: { priceInstalled: price(get('priceInstalled')), priceUnitOnly: price(get('priceUnitOnly')), priceWholesale: price(get('priceWholesale')) },
    })
  }
  const dup = cols.find((c, i) => cols.findIndex((x) => x.btu === c.btu && x.unitModel === c.unitModel) !== i)
  if (dup) return { error: `ขนาด ${dup.btu.toLocaleString()} BTU รุ่น "${dup.unitModel}" ซ้ำกัน ถ้ามี 2 แบบให้ใส่ชื่อรุ่นต่างกัน` }
  const deleteIds = locked ? [] : f.getAll('deleteSpecs').map(String)

  const base = {
    nameTh, nameEn: s(f, 'nameEn', 200), description: s(f, 'description', 4000), descriptionEn: s(f, 'descriptionEn', 4000),
    hidden: f.get('hidden') === 'on', featured: f.get('featured') === 'on',
    images: f.getAll('images').map(String).filter((u) => u.startsWith('/') || u.startsWith('https://')).slice(0, 20),
    btu: [...new Set(cols.map((c) => c.btu))].sort((a, b) => a - b),
  }

  let productId = id
  if (!id) {
    const brandId = parseInt(s(f, 'brandId'), 10), typeId = parseInt(s(f, 'typeId'), 10)
    if (!model) return { error: 'กรุณากรอกชื่อรุ่น' }
    const brand = await prisma.brand.findUnique({ where: { id: brandId } })
    if (!brand || !(await prisma.productType.findUnique({ where: { id: typeId } }))) return { error: 'กรุณาเลือกแบรนด์และประเภท' }
    let slug = `${brand.slug}-${slugify(model)}`
    for (let i = 2; await prisma.product.findUnique({ where: { slug } }); i++) slug = `${brand.slug}-${slugify(model)}-${i}`
    const last = await prisma.product.findFirst({ where: { brandId }, orderBy: { sortOrder: 'desc' }, select: { sortOrder: true } })
    const created = await prisma.product.create({
      data: { ...base, slug, model, brandId, typeId, inverter: f.get('inverter') === 'on', solar: f.get('solar') === 'on', sortOrder: (last?.sortOrder ?? 0) + 1 },
    })
    productId = created.id
  } else {
    await prisma.product.update({
      where: { id },
      data: { ...base, ...(locked ? {} : { model: model || undefined, inverter: f.get('inverter') === 'on', solar: f.get('solar') === 'on' }) },
    })
  }

  await prisma.$transaction([
    ...(deleteIds.length ? [prisma.productSpec.deleteMany({ where: { id: { in: deleteIds }, productId: productId! } })] : []),
    ...cols.map((c) => c.key.startsWith('new-')
      ? prisma.productSpec.create({ data: { productId: productId!, btu: c.btu, unitModel: c.unitModel, ...c.prices, ...c.tech } })
      : prisma.productSpec.update({
          where: { id: c.key, productId: productId! },
          data: { ...c.prices, ...(locked ? {} : { btu: c.btu, unitModel: c.unitModel, ...c.tech }) },
        })),
  ])
  revalidatePublic()
  redirect(safeReturn(f.get('return')) ?? '/admin/products?saved=1')
}

export async function toggleHidden(id: string) {
  await requireAdmin()
  const p = await prisma.product.findUniqueOrThrow({ where: { id }, select: { hidden: true } })
  await prisma.product.update({ where: { id }, data: { hidden: !p.hidden } })
  revalidatePublic()
}
