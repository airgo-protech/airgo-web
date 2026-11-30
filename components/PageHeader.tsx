import Link from 'next/link'
import { getDict, href, type Locale } from '@/lib/i18n'

export function PageHeader({ lang, eyebrow, title, intro, crumbs }: { lang: Locale; eyebrow?: string; title: string; intro?: string; crumbs?: { href: string; label: string }[] }) {
  return (
    <section className="border-b border-rule bg-surface">
      <div className="container-x py-10 md:py-14">
        {crumbs && (
          <nav aria-label="breadcrumb" className="mb-3 text-sm text-muted">
            <Link href={href(lang, '/')} className="hover:text-brand">{getDict(lang).crumbsHome}</Link>
            {crumbs.map((c) => <span key={c.href}> / <Link href={c.href} className="hover:text-brand">{c.label}</Link></span>)}
          </nav>
        )}
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-1 text-3xl font-bold text-heading md:text-4xl">{title}</h1>
        {intro && <p className="mt-3 max-w-3xl text-lg text-muted">{intro}</p>}
      </div>
    </section>
  )
}
