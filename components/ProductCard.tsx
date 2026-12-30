import Image from 'next/image'
import Link from 'next/link'
import { btuRange, formatBaht, lowestPrice } from '@/lib/catalog'
import { SHOW_PRICES } from '@/lib/catalogOpen'
import { getDict, href, pick, type Locale } from '@/lib/i18n'
import { defaultBtu, productPath } from '@/lib/productPath'
import type { PriceTier } from '@/lib/priceTier'
import { PriceTierBadge } from './PriceTierBadge'
import { StaffEditLink, cardEditCls } from './StaffEditLink'

type Props = { id?: string; lang: Locale; slug: string; model: string; nameTh: string; nameEn: string; images: string[]; btu: number[]; inverter: boolean; featured?: boolean; tier?: PriceTier; compressorYears?: number; typeSlug: string; brand: { slug: string; name: string }; specs?: { btu: number; pricePublic: number | null; priceFull: number | null }[] }

export function ProductCard({ id, lang, slug, model, nameTh, nameEn, images, btu, inverter, featured, tier, compressorYears, typeSlug, brand, specs = [] }: Props) {
  const priceFrom = lowestPrice(specs)
  const name = pick(lang, nameTh, nameEn)
  // Beside "Inverter" on the photo: on a phone both are set smaller, without the shield, to fit the card.
  const warranty = compressorYears && (
    <span className="tag inline-flex items-center gap-1 whitespace-nowrap bg-[color-mix(in_srgb,var(--tasaki)_14%,var(--card))] px-2 text-tasaki max-md:px-1.5 max-md:text-[9px] max-md:tracking-tight">
      <svg aria-hidden viewBox="0 0 12 14" className="h-3 w-auto shrink-0 max-md:hidden"><path fill="currentColor" d="M6 0l6 2v5c0 3.4-2.5 5.9-6 7-3.5-1.1-6-3.6-6-7V2z" /><path fill="none" stroke="var(--card)" strokeWidth="1.6" d="M3.2 6.8l2 2 3.6-4" /></svg>
      {getDict(lang).compressorWarranty(compressorYears)}
    </span>
  )
  return (
    <div className="relative flex">
    {id && <StaffEditLink to={`/admin/products/${id}`} className={cardEditCls}>✎ {lang === 'en' ? 'Edit' : 'แก้ไข'}</StaffEditLink>}
    <Link href={href(lang, productPath({ slug, inverter, brand }, defaultBtu(specs)))} className="cut group relative flex flex-1 flex-col overflow-hidden border border-rule bg-card transition hover:-translate-y-0.5 hover:border-brand">
      <div className="relative aspect-[4/3] stage">
        {/* unoptimized: product pictures are small ready-made webp files (1200 px, about 30 KB), so they don't use up Vercel's image resizing quota */}
        {/* wall units are low and wide; the taller types are set smaller, clear of the badges */}
        {images[0] && <Image unoptimized src={images[0]} alt={`${brand.name} ${model} ${name}`} fill sizes="(min-width:1024px) 25vw, 50vw" className={`object-contain transition group-hover:scale-[1.03] ${typeSlug === 'wall-mounted' ? 'p-3 md:p-4' : 'px-4 py-6 md:p-7'}`} />}
        {/* kept clear of the corner flag */}
        <div className={`absolute left-3 top-3 flex flex-wrap items-center gap-1.5 ${featured ? 'right-14' : warranty ? 'right-0 md:right-3' : 'right-3'} ${warranty ? 'max-md:left-2 max-md:gap-[3px]' : ''}`}>
          {inverter && <span className={`tag bg-tasaki text-white ${warranty ? 'max-md:px-1.5 max-md:text-[10px]' : ''}`}>Inverter</span>}
          {warranty}
        </div>
        {tier && <PriceTierBadge small tier={tier} lang={lang} brand={brand.name} className="absolute bottom-2 left-2.5 h-5 w-auto md:bottom-3 md:left-3" />}
      </div>
      {/* popular (starred in admin): red corner flag, cut on the card's angle */}
      {featured && <span aria-label={lang === 'en' ? 'Popular' : 'ยอดนิยม'} className="absolute right-0 top-0 grid h-14 w-14 place-items-start justify-items-end bg-brand-fill p-1.5 pr-2 text-sm font-bold text-white [clip-path:polygon(0_0,calc(100%-18px)_0,100%_18px,100%_100%)]">★</span>}
      <div className="flex flex-1 flex-col gap-1 p-3 pb-4 md:p-4 md:pb-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-tasaki">{brand.name}</p>
        <p className="break-words text-lg font-semibold leading-tight text-heading">{model}</p>
        <p className="text-sm text-muted">{name}</p>
        <p className="mt-auto pt-2 text-sm font-medium text-ink">{btuRange(btu)}</p>
        {!SHOW_PRICES && <p className="text-sm font-semibold text-brand">{getDict(lang).askPrice} →</p>}
        {priceFrom != null && <p className="text-sm text-muted">{getDict(lang).priceRetailFrom} <strong className="text-lg text-brand">{formatBaht(priceFrom.price)}</strong>{priceFrom.full != null && <> <s aria-label={`${getDict(lang).priceFull} ${formatBaht(priceFrom.full)}`}>{formatBaht(priceFrom.full)}</s></>}</p>}
      </div>
      <span aria-hidden className="absolute bottom-0 left-0 h-1 w-[calc(100%-18px)] origin-left scale-x-0 bg-brand-fill transition group-hover:scale-x-100 [clip-path:polygon(0_0,100%_0,calc(100%-6px)_100%,0_100%)]" />
    </Link>
    </div>
  )
}
