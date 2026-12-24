import { getDict, type Locale } from '@/lib/i18n'
import type { PriceTier } from '@/lib/priceTier'

// Natural sizes of the drawings. The small ones ("-sm") have a lower chip around the same text,
// so at the height of the "Inverter" tag their text is its size too.
const FULL = { height: 36, th: { economy: 120, value: 103, premium: 121 }, en: { economy: 134, value: 108, premium: 132 } }
const SMALL = { height: 28, th: { economy: 112, value: 95, premium: 113 }, en: { economy: 126, value: 100, premium: 124 } }

/** Economy / value / premium: the model's price rank within its brand (lib/priceTier.ts). Drawn in VectorCraft. */
export function PriceTierBadge({ tier, lang, brand, small, className }: { tier: PriceTier; lang: Locale; brand: string; small?: boolean; className?: string }) {
  const t = getDict(lang).tiers
  const label = t.about(t[tier], brand)
  const size = small ? SMALL : FULL
  // eslint-disable-next-line @next/next/no-img-element -- a small SVG: nothing for the image optimizer to do
  return <img src={`/badges/price-${tier}-${lang}${small ? '-sm' : ''}.svg`} alt={label} title={label} width={size[lang][tier]} height={size.height} className={className} />
}
