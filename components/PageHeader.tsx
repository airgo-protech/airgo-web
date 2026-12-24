import Link from 'next/link'
import { getDict, href, type Locale } from '@/lib/i18n'

export function PageHeader({ lang, eyebrow, title, intro, crumbs, compact }: { lang: Locale; eyebrow?: string; title: string; intro?: string; crumbs?: { href: string; label: string }[]; compact?: boolean }) {
  return (
    <section className="band band-bars">
      <div className={`container-x relative z-[1] ${compact ? 'py-6 md:py-10' : 'pb-14 pt-10 md:pb-20 md:pt-16'}`}>
        {crumbs && (
          <nav aria-label="breadcrumb" className="mb-4 text-sm text-muted">
            <Link href={href(lang, '/')} className="hover:text-brand">{getDict(lang).crumbsHome}</Link>
            {crumbs.map((c) => <span key={c.href}> / <Link href={c.href} className="hover:text-brand">{c.label}</Link></span>)}
          </nav>
        )}
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-3 max-w-4xl text-3xl text-heading md:text-5xl">{title}</h1>
        {intro && <p className="mt-3 max-w-3xl text-lg text-muted">{intro}</p>}
      </div>
    </section>
  )
}
