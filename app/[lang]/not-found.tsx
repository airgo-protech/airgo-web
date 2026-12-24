'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CATALOG_OPEN } from '@/lib/catalogOpen'
import { getDict, href, type Locale } from '@/lib/i18n'

// not-found receives no params; read the language from the URL.
export default function NotFound() {
  const lang: Locale = usePathname()?.startsWith('/en') ? 'en' : 'th'
  const t = getDict(lang).notFound
  return (
    <div className="container-x py-24 text-center">
      <h1 className="text-3xl font-bold text-heading">{t.title}</h1>
      <p className="mt-2 text-muted">{CATALOG_OPEN ? t.body : t.bodyNoCatalog}</p>
      <div className="mt-6 flex justify-center gap-3">{CATALOG_OPEN && <Link href={href(lang, '/products')} className="btn btn-primary">{t.products}</Link>}<Link href={href(lang, '/contact')} className="btn btn-ghost">{t.contact}</Link></div>
    </div>
  )
}
