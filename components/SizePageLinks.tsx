import Link from 'next/link'
import { sizePath, type SizePage } from '@/lib/btu'
import { href, type Locale } from '@/lib/i18n'

/** Links to brand + type + size price pages (/tasaki/walltype/9000). */
export function SizePageLinks({ lang, items, label }: { lang: Locale; items: SizePage[]; label: (p: SizePage) => string }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2 text-sm">
      {items.map((p) => <Link key={sizePath(p)} href={href(lang, sizePath(p))} className="border border-rule px-3 py-1.5 text-ink hover:border-brand hover:text-brand">{label(p)}</Link>)}
    </div>
  )
}
