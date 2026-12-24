import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { decryptCost, hasCostKey } from '@/lib/costCrypto'
import { PriceTable } from './PriceTable'

export const metadata = { title: 'ราคา' }

// Website prices of every size, one brand at a time, beside our cost and the
// competitors' prices (ADMIN only, never sent to the public pages).
export default async function PricesPage({ searchParams }: { searchParams: Promise<{ brand?: string }> }) {
  await requireAdmin()
  const { brand: slug } = await searchParams
  const brands = await prisma.brand.findMany({ where: { products: { some: {} } }, orderBy: { sortOrder: 'asc' }, select: { id: true, slug: true, name: true } })
  const brand = brands.find((b) => b.slug === slug) ?? brands[0]
  const rows = brand
    ? await prisma.product.findMany({
        where: { brandId: brand.id },
        orderBy: [{ hidden: 'asc' }, { type: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
        select: {
          id: true, model: true, nameTh: true, hidden: true,
          specs: { orderBy: [{ btu: 'asc' }, { unitModel: 'asc' }], select: { id: true, btu: true, unitModel: true, pricePublic: true, priceFull: true, costEncrypted: true, refHomepro: true, refModernair: true } },
        },
      })
    : []
  const products = rows.map((p) => ({
    ...p,
    specs: p.specs.map(({ costEncrypted, ...s }) => {
      const priceCost = costEncrypted ? decryptCost(costEncrypted, s.id) : null
      return { ...s, priceCost, costUnreadable: !!costEncrypted && priceCost == null }
    }),
  }))

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-heading">ราคา</h1>
      <p className="mt-1 text-sm text-muted">แก้หลายรุ่นแล้วกดบันทึกครั้งเดียว หน้าเว็บเปลี่ยนตามทันที · เว้นว่างราคาขายปลีก = ไม่แสดงราคา · ราคาเต็มแสดงแบบขีดฆ่าเมื่อสูงกว่าราคาขายปลีก · ช่องสีเทา (ทุน และราคาคู่แข่ง) เห็นเฉพาะแอดมิน</p>
      {/* plain links: a full page load lets the browser warn about unsaved prices */}
      <nav aria-label="แบรนด์" className="mt-4 flex flex-wrap gap-2 text-sm">
        {brands.map((b) => (
          <a key={b.id} href={`/admin/prices?brand=${b.slug}`} aria-current={b.id === brand?.id ? 'page' : undefined}
            className={`rounded-lg border px-3 py-1.5 font-medium ${b.id === brand?.id ? 'border-brand bg-brand-soft text-brand' : 'border-rule bg-white text-ink hover:border-brand'}`}>{b.name}</a>
        ))}
      </nav>
      {!hasCostKey() && <p role="alert" className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">ยังไม่ได้ตั้งกุญแจเข้ารหัส (COST_ENCRYPTION_KEY) จึงดูและบันทึกราคาทุนไม่ได้ ราคาอื่นใช้ได้ตามปกติ</p>}
      <PriceTable key={brand?.id} products={products} costLocked={!hasCostKey()} />
    </div>
  )
}
