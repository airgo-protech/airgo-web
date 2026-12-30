import { unstable_cache } from 'next/cache'
import { prisma } from './db'
import { SHOW_PRICES } from './catalogOpen'

// Price rank of a model among the same brand's models of the same type:
// the cheapest third is economy, the dearest third premium, the rest value.
export type PriceTier = 'economy' | 'value' | 'premium'
type Model = { slug: string; group: string; specs: { btu: number; pricePublic: number | null }[] }

/** Sizes within 12% of each other are sold as the same size (12,000 and 13,000). */
const sameSize = (a: number, b: number) => Math.max(a, b) / Math.min(a, b) <= 1.12
const median = (n: number[]) => { const s = [...n].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }

/** Cheap at the smallest size only: dearer than a "value" model from 12,300 BTU up, so never economy. */
const NOT_ECONOMY = new Set(['daikin-ftkq-yv2s'])

export function rankByPrice(models: Model[]): Record<string, PriceTier> {
  const tiers: Record<string, PriceTier> = {}
  for (const group of new Set(models.map((m) => m.group))) {
    const rows = models.filter((m) => m.group === group).map((m) => ({
      slug: m.slug, sizes: m.specs.flatMap((s) => (s.pricePublic == null ? [] : [{ btu: s.btu, price: s.pricePublic }])).sort((a, b) => a.btu - b.btu || a.price - b.price),
    }))
    // Compared at the model's smallest size that another model also has: the "from" price a
    // visitor sees on the card, without calling a model expensive for starting at a bigger size.
    const scored = rows.flatMap((row) => {
      const ratios = row.sizes.flatMap((s) => {
        const others = rows.filter((r) => r !== row).flatMap((r) => { const near = r.sizes.filter((x) => sameSize(x.btu, s.btu)).sort((a, b) => Math.abs(a.btu - s.btu) - Math.abs(b.btu - s.btu) || a.price - b.price); return near.length ? [near[0].price] : [] })
        return others.length ? [s.price / median([...others, s.price])] : []
      })
      return ratios.length ? [{ slug: row.slug, score: Math.round(ratios[0] * 100) }] : []
    })
    // The only model of its type: nothing to rank, no badge.
    if (scored.length < 2) continue
    const third = Math.max(1, Math.round(scored.length / 3))
    for (const m of scored) {
      const low = scored.filter((x) => x.score < m.score).length < third
      const high = scored.filter((x) => x.score > m.score).length < third
      tiers[m.slug] = low === high ? 'value' : low ? 'economy' : 'premium'
    }
    // A model in a size no other has (Tasaki 33,000 BTU): placed among the ranked ones by price per
    // BTU against each one's nearest size, without moving their badges.
    const scores = (tier: PriceTier) => scored.filter((x) => tiers[x.slug] === tier).map((x) => x.score)
    for (const row of rows) {
      const own = row.sizes[0]
      if (!own || tiers[row.slug]) continue
      const perBtu = rows.filter((r) => tiers[r.slug] && scored.some((x) => x.slug === r.slug)).map((r) => {
        const near = [...r.sizes].sort((a, b) => Math.abs(a.btu - own.btu) - Math.abs(b.btu - own.btu) || a.price - b.price)[0]
        return near.price / near.btu
      })
      const score = Math.round((own.price / own.btu / median(perBtu)) * 100)
      // Cheap per BTU but a big machine (Daikin FDMRN, 78,890 baht): "economy" beside that price confuses, so no badge.
      if (score <= Math.max(...scores('economy'))) continue
      tiers[row.slug] = score >= Math.min(...scores('premium')) ? 'premium' : 'value'
    }
  }
  for (const slug of NOT_ECONOMY) if (tiers[slug] === 'economy') tiers[slug] = 'value'
  return tiers
}

/** By product slug. Prices saved in admin refresh it (see lib/revalidate.ts). */
const loadPriceTiers = unstable_cache(async () => {
  const products = await prisma.product.findMany({
    where: { hidden: false },
    select: { slug: true, brandId: true, typeId: true, specs: { select: { btu: true, pricePublic: true } } },
  })
  return rankByPrice(products.map((p) => ({ slug: p.slug, group: `${p.brandId}-${p.typeId}`, specs: p.specs })))
}, ['price-badges-3'], { revalidate: 3600, tags: ['catalog'] })

/** The badges to show: none while prices are not shown, since they rank models by price. */
export const getPriceTiers = async (): Promise<Record<string, PriceTier>> => (SHOW_PRICES ? loadPriceTiers() : {})
