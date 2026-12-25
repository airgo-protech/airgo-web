import Link from 'next/link'
import { navItems } from './nav'
import { company, lineHref, telHref } from '@/lib/site'
import { getDict, href, type Locale } from '@/lib/i18n'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { ThemeToggle } from './ThemeToggle'
import { LangSwitch } from './LangSwitch'
import { StaffOnly } from './StaffOnly'

export function Header({ lang }: { lang: Locale }) {
  const t = getDict(lang)
  const items = navItems(lang)
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-page/95 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-3">
        <Link href={href(lang, '/')} className="shrink-0" aria-label={lang === 'en' ? company.nameEn : company.nameTh}>
          <Logo className="h-10 w-auto" />
        </Link>
        <nav className="hidden items-center gap-0.5 whitespace-nowrap xl:flex" aria-label={t.menu}>
          {items.map((n) => {
            const link = (
              <Link key={n.href} href={n.href} className="rounded-lg px-2.5 py-2 text-[15px] font-medium text-ink/80 hover:bg-surface hover:text-heading">
                {n.label}
              </Link>
            )
            return n.adminOnly ? <StaffOnly key={n.href} roles={['ADMIN']}>{link}</StaffOnly> : link
          })}
        </nav>
        <div className="flex items-center gap-1.5">
          <a href={telHref(company.phone)} data-track="call" className="mr-1 hidden whitespace-nowrap text-sm font-semibold text-heading 2xl:block">{company.phone}</a>
          {company.lineId && <a href={lineHref(company.lineId)} target="_blank" rel="noopener" data-track="line" className="btn btn-line mr-1 hidden !px-3 !py-2 text-sm md:inline-flex">LINE</a>}
          <LangSwitch lang={lang} label={t.switchTo} title={t.switchLabel} />
          <ThemeToggle labels={t.theme} />
          {/* Staff sign-in: /admin sends signed-out visitors to /admin/login, signed-in staff straight to the panel */}
          <a href="/admin" rel="nofollow" title={t.signIn} aria-label={t.signIn}
            className="relative hidden size-10 place-items-center rounded-lg border border-rule text-ink hover:border-brand hover:text-brand sm:grid">
            {/* green dot = this browser is signed in */}
            <StaffOnly><span className="absolute -right-1 -top-1 size-3 rounded-full bg-emerald-500 ring-2 ring-page" aria-hidden /></StaffOnly>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </a>
          <Link href={href(lang, '/contact')} className="btn btn-primary ml-1 hidden !py-2 text-sm sm:inline-flex">{t.quoteCta}</Link>
          <MobileMenu items={[...items, { href: href(lang, '/faq'), label: t.nav.faq }, { href: href(lang, '/contact'), label: `${t.nav.contact} / ${t.quoteCta}` }, { href: '/admin', label: `⚙ ${t.signIn}` }]} label={t.menu} />
        </div>
      </div>
    </header>
  )
}
