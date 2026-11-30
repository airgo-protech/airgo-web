'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { href, neutralPath, type Locale } from '@/lib/i18n'

// Same page in the other language: /products ↔ /en/products (hash kept by the browser only).
export function LangSwitch({ lang, label, title }: { lang: Locale; label: string; title: string }) {
  const pathname = usePathname()
  const other: Locale = lang === 'th' ? 'en' : 'th'
  return (
    <Link
      href={href(other, neutralPath(pathname))}
      hrefLang={other}
      lang={other}
      title={title}
      aria-label={title}
      className="grid h-10 min-w-10 place-items-center rounded-lg border border-rule px-2 text-sm font-semibold text-ink hover:border-brand hover:text-brand"
    >
      {label}
    </Link>
  )
}
