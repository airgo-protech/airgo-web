'use server'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { audit } from '@/lib/audit'
import { revalidatePublic } from '@/lib/revalidate'
import { encryptCost, hasCostKey } from '@/lib/costCrypto'

type PriceField = 'pricePublic' | 'priceFull' | 'priceCost' | 'refListPrice' | 'refHomepro' | 'refModernair'
export type PriceChange = { id: string } & Partial<Record<PriceField, number | null>>
export type PriceResult = { ok?: string; error?: string }

const valid = (v: unknown) => v === undefined || v === null || (Number.isInteger(v) && (v as number) > 0 && (v as number) < 10_000_000)

/** Saves only the fields that were edited, all or nothing. */
export async function savePrices(changes: PriceChange[]): Promise<PriceResult> {
  const me = await requireAdmin()
  if (!Array.isArray(changes) || !changes.length || changes.length > 1000) return { error: 'ไม่มีราคาที่เปลี่ยน' }
  if (!changes.every((c) => typeof c?.id === 'string' && [c.pricePublic, c.priceFull, c.priceCost, c.refListPrice, c.refHomepro, c.refModernair].every(valid))) return { error: 'ราคาต้องเป็นตัวเลขจำนวนเต็มมากกว่า 0' }

  if (!hasCostKey() && changes.some((c) => c.priceCost !== undefined)) return { error: 'ยังไม่ได้ตั้งกุญแจเข้ารหัสราคาทุน จึงบันทึกราคาทุนไม่ได้' }

  const specs = await prisma.productSpec.findMany({ where: { id: { in: changes.map((c) => c.id) } }, select: { id: true, product: { select: { id: true, model: true, nameTh: true } } } })
  if (specs.length !== new Set(changes.map((c) => c.id)).size) return { error: 'มีบางขนาดถูกลบไปแล้ว กรุณาโหลดหน้านี้ใหม่' }

  await prisma.$transaction(changes.map((c) => prisma.productSpec.update({ where: { id: c.id }, data: { pricePublic: c.pricePublic, priceFull: c.priceFull, costEncrypted: c.priceCost == null ? c.priceCost : encryptCost(c.priceCost, c.id), refListPrice: c.refListPrice, refHomepro: c.refHomepro, refModernair: c.refModernair } })))
  revalidatePublic()
  const products = new Map(specs.map((s) => [s.product.id, s.product]))
  for (const p of products.values()) await audit(me, 'update', 'product', p.id, `ราคา ${p.nameTh} (${p.model})`)
  return { ok: `บันทึกราคาแล้ว ${changes.length} ขนาด` }
}
