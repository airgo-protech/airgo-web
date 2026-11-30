import Image from 'next/image'
import Link from 'next/link'
import { btuRange } from '@/lib/catalog'
import { href, pick, type Locale } from '@/lib/i18n'

type Props = { lang: Locale; slug: string; model: string; nameTh: string; nameEn: string; images: string[]; btu: number[]; inverter: boolean; solar: boolean; brandName?: string }

export function ProductCard({ lang, slug, model, nameTh, nameEn, images, btu, inverter, solar, brandName }: Props) {
  const name = pick(lang, nameTh, nameEn)
  return (
    <Link href={href(lang, `/products/${slug}`)} className="group flex flex-col overflow-hidden rounded-2xl border border-rule bg-card transition hover:-translate-y-0.5 hover:border-brand hover:shadow-lg">
      <div className="relative aspect-[4/3] bg-img">
        {images[0] && <Image src={images[0]} alt={`${brandName ?? ''} ${model} ${name}`.trim()} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-contain p-3 transition group-hover:scale-[1.03] md:p-4" />}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {inverter && <span className="rounded-full bg-tasaki px-2 py-0.5 text-[11px] font-semibold text-white">Inverter</span>}
          {solar && <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-semibold text-white">Solar Hybrid</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3 md:p-4">
        {brandName && <p className="text-xs font-semibold uppercase tracking-wide text-tasaki">{brandName}</p>}
        <p className="break-words font-bold text-heading">{model}</p>
        <p className="text-sm text-muted">{name}</p>
        <p className="mt-auto pt-2 text-sm font-medium text-ink">{btuRange(btu)}</p>
      </div>
    </Link>
  )
}
