import Image from 'next/image'
import Link from 'next/link'
import { btuRange } from '@/lib/catalog'
import { href, pick, type Locale } from '@/lib/i18n'
import { StaffEditLink, cardEditCls } from './StaffEditLink'

type Props = { id?: string; lang: Locale; slug: string; model: string; nameTh: string; nameEn: string; images: string[]; btu: number[]; inverter: boolean; featured?: boolean; brandName?: string }

export function ProductCard({ id, lang, slug, model, nameTh, nameEn, images, btu, inverter, featured, brandName }: Props) {
  const name = pick(lang, nameTh, nameEn)
  return (
    <div className="relative flex">
    {id && <StaffEditLink to={`/admin/products/${id}`} className={cardEditCls}>✎ {lang === 'en' ? 'Edit' : 'แก้ไข'}</StaffEditLink>}
    <Link href={href(lang, `/products/${slug}`)} className="cut group relative flex flex-1 flex-col overflow-hidden border border-rule bg-card transition hover:-translate-y-0.5 hover:border-brand">
      <div className="relative aspect-[4/3] stage">
        {images[0] && <Image src={images[0]} alt={`${brandName ?? ''} ${model} ${name}`.trim()} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-contain p-3 transition group-hover:scale-[1.03] md:p-4" />}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {inverter && <span className="tag bg-tasaki text-white">Inverter</span>}
        </div>
      </div>
      {/* popular (starred in admin): gold corner flag, cut on the card's angle */}
      {featured && <span aria-label={lang === 'en' ? 'Popular' : 'ยอดนิยม'} className="absolute right-0 top-0 grid h-14 w-14 place-items-start justify-items-end bg-gold bg-gold-grad p-1.5 pr-2 text-sm font-bold text-[#17191e] [clip-path:polygon(0_0,calc(100%-18px)_0,100%_18px,100%_100%)]">★</span>}
      <div className="flex flex-1 flex-col gap-1 p-3 pb-4 md:p-4 md:pb-5">
        {brandName && <p className="text-xs font-semibold uppercase tracking-wide text-tasaki">{brandName}</p>}
        <p className="break-words text-lg font-extrabold italic leading-tight text-heading">{model}</p>
        <p className="text-sm text-muted">{name}</p>
        <p className="mt-auto pt-2 text-sm font-medium text-ink">{btuRange(btu)}</p>
      </div>
      <span aria-hidden className="absolute bottom-0 left-0 h-1.5 w-[calc(100%-18px)] bg-brand-fill [clip-path:polygon(0_0,100%_0,calc(100%-6px)_100%,0_100%)]" />
    </Link>
    </div>
  )
}
