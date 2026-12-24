import { getDict, type Locale } from '@/lib/i18n'
import type { PriceTier } from '@/lib/priceTier'

// Natural widths of the drawings, all 36 high.
const WIDTH = { th: { economy: 120, value: 103, premium: 121 }, en: { economy: 134, value: 108, premium: 132 } }

/** Economy / value / premium: the model's price rank within its brand (lib/priceTier.ts). Drawn in VectorCraft. */
export function PriceTierBadge({ tier, lang, brand, className }: { tier: PriceTier; lang: Locale; brand: string; className?: string }) {
  const t = getDict(lang).tiers
  const label = t.about(t[tier], brand)
  // eslint-disable-next-line @next/next/no-img-element -- a small SVG: nothing for the image optimizer to do
  return <img src={`/badges/price-${tier}-${lang}.svg`} alt={label} title={label} width={WIDTH[lang][tier]} height={36} className={className} />
}
