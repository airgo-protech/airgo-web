import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { decryptCost, hasCostKey } from '@/lib/costCrypto'
import { PriceTable } from './PriceTable'

export const metadata = { title: 'ราคา' }

// Website prices of every size, for all brands or one, beside our cost and the
// competitors' prices (ADMIN only, never sent to the public pages).
export default async function PricesPage({ searchParams }: { searchParams: Promise<{ brand?: string }> }) {
  await requireAdmin()
  const { brand: slug } = await searchParams
  const brands = await prisma.brand.findMany({ where: { products: { some: {} } }, orderBy: { sortOrder: 'asc' }, select: { id: true, slug: true, name: true } })
  const brand = brands.find((b) => b.slug === slug) // none = all brands
  const rows = await prisma.product.findMany({
    where: { brandId: brand?.id },
    orderBy: [{ brand: { sortOrder: 'asc' } }, { hidden: 'asc' }, { type: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
    select: {
      id: true, model: true, nameTh: true, hidden: true, brand: { select: { name: true } }, type: { select: { nameTh: true } },
      specs: { orderBy: [{ btu: 'asc' }, { unitModel: 'asc' }], select: { id: true, btu: true, unitModel: true, pricePublic: true, priceFull: true, costEncrypted: true, refListPrice: true, refHomepro: true, refModernair: true } },
    },
  })
  const specs = rows.flatMap((p) =>
    p.specs.map(({ costEncrypted, ...s }) => {
      const priceCost = costEncrypted ? decryptCost(costEncrypted, s.id) : null
      return { ...s, productId: p.id, brand: p.brand.name, type: p.type.nameTh.replace(/^เครื่องปรับอากาศ(ชนิด)?/, ''), model: p.model, nameTh: p.nameTh, hidden: p.hidden, priceCost, costUnreadable: !!costEncrypted && priceCost == null }
    }),
  )

  return (
    <div>
      <h1 className="text-2xl font-bold text-heading">ราคา</h1>
      <p className="mt-1 text-sm text-muted">แก้หลายรุ่นแล้วกดบันทึกครั้งเดียว หน้าเว็บเปลี่ยนตามทันที · ลูกค้าเห็นแค่ "ราคาโชว์เต็ม" (ขีดฆ่า) กับ "ราคาโชว์ลด" · เว้นว่างราคาโชว์ลด = ไม่แสดงราคา · ช่องสีเทาเห็นเฉพาะแอดมิน</p>
      {/* plain links: a full page load lets the browser warn about unsaved prices */}
      <nav aria-label="แบรนด์" className="mt-4 flex flex-wrap gap-2 text-sm">
        {[{ id: undefined, slug: '', name: 'ทั้งหมด' }, ...brands].map((b) => (
          <a key={b.slug} href={b.slug ? `/admin/prices?brand=${b.slug}` : '/admin/prices'} aria-current={b.id === brand?.id ? 'page' : undefined}
            className={`rounded-lg border px-3 py-1.5 font-medium ${b.id === brand?.id ? 'border-brand bg-brand-soft text-brand' : 'border-rule bg-white text-ink hover:border-brand'}`}>{b.name}</a>
        ))}
      </nav>
      {!hasCostKey() && <p role="alert" className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">ยังไม่ได้ตั้งกุญแจเข้ารหัส (COST_ENCRYPTION_KEY) จึงดูและบันทึกราคาทุนไม่ได้ ราคาอื่นใช้ได้ตามปกติ</p>}
      <PriceTable key={brand?.id ?? 'all'} specs={specs} costLocked={!hasCostKey()} />
    </div>
  )
}
