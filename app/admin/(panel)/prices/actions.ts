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

  // One statement for all sizes: hundreds of separate updates run past the transaction
  // time limit. A key left out of `v` keeps its value, null clears it.
  const values = changes.map(({ id, pricePublic, priceFull, priceCost, refListPrice, refHomepro, refModernair }) => ({
    id, pricePublic, priceFull, refListPrice, refHomepro, refModernair,
    costEncrypted: priceCost == null ? priceCost : encryptCost(priceCost, id),
  }))
  await prisma.$executeRaw`
    UPDATE "ProductSpec" s SET
      "pricePublic" = CASE WHEN jsonb_exists(v, 'pricePublic') THEN (v->>'pricePublic')::int ELSE s."pricePublic" END,
      "priceFull" = CASE WHEN jsonb_exists(v, 'priceFull') THEN (v->>'priceFull')::int ELSE s."priceFull" END,
      "costEncrypted" = CASE WHEN jsonb_exists(v, 'costEncrypted') THEN v->>'costEncrypted' ELSE s."costEncrypted" END,
      "refListPrice" = CASE WHEN jsonb_exists(v, 'refListPrice') THEN (v->>'refListPrice')::int ELSE s."refListPrice" END,
      "refHomepro" = CASE WHEN jsonb_exists(v, 'refHomepro') THEN (v->>'refHomepro')::int ELSE s."refHomepro" END,
      "refModernair" = CASE WHEN jsonb_exists(v, 'refModernair') THEN (v->>'refModernair')::int ELSE s."refModernair" END
    FROM jsonb_array_elements(${JSON.stringify(values)}::jsonb) AS v
    WHERE s.id = v->>'id'`
  revalidatePublic()
  const products = new Map(specs.map((s) => [s.product.id, s.product]))
  await Promise.all([...products.values()].map((p) => audit(me, 'update', 'product', p.id, `ราคา ${p.nameTh} (${p.model})`)))
  return { ok: `บันทึกราคาแล้ว ${changes.length} ขนาด` }
}
