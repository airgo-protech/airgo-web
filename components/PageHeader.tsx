import Link from 'next/link'
import { getDict, href, type Locale } from '@/lib/i18n'

export function PageHeader({ lang, eyebrow, title, intro, crumbs }: { lang: Locale; eyebrow?: string; title: string; intro?: string; crumbs?: { href: string; label: string }[] }) {
  return (
    <section className="band-red [--band-cut:28px]">
      <div className="container-x relative z-[1] pb-14 pt-10 md:pb-16 md:pt-14">
        {crumbs && (
          <nav aria-label="breadcrumb" className="mb-4 text-sm text-white/75">
            <Link href={href(lang, '/')} className="hover:text-gold">{getDict(lang).crumbsHome}</Link>
            {crumbs.map((c) => <span key={c.href}> / <Link href={c.href} className="hover:text-gold">{c.label}</Link></span>)}
          </nav>
        )}
        {eyebrow && <p className="eyebrow eyebrow-light">{eyebrow}</p>}
        <h1 className="mt-3 text-3xl md:text-5xl">{title}</h1>
        {intro && <p className="mt-3 max-w-3xl text-lg text-white/85">{intro}</p>}
      </div>
    </section>
  )
}
