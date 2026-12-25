import Link from 'next/link'
import { company, fullAddress, lineHref, telHref } from '@/lib/site'
import { getDict, href, type Locale } from '@/lib/i18n'
import { navItems } from './nav'
import { Logo } from './Logo'

export function Footer({ lang }: { lang: Locale }) {
  const t = getDict(lang)
  const f = t.footer
  return (
    <footer className="mt-20 bg-dark text-white/80">
      <div className="container-x grid gap-10 py-12 md:grid-cols-3">
        <div>
          <Logo className="logo-on-dark h-12 w-auto" />
          <p className="mt-4 font-semibold text-white">{lang === 'en' ? company.nameEn : company.nameTh}</p>
          <p className="mt-2 text-sm leading-relaxed">{f.about(company.founded)} · {company.certifications.join(', ')}</p>
        </div>
        <div className="text-sm leading-7">
          <p className="mb-2 font-semibold text-white">{f.contact}</p>
          <address className="not-italic">{fullAddress()}</address>
          <p>{f.tel} <a className="hover:text-white" href={telHref(company.landline)}>{company.landline}</a> ({company.landlineRole[lang]})</p>
          <p>{f.tel} <a className="hover:text-white" href={telHref(company.phone)}>{company.phone}</a> ({company.phoneRole[lang]})</p>
          {company.lineId && <p>LINE <a className="hover:text-white" href={lineHref(company.lineId)} target="_blank" rel="noopener">{company.lineId}</a></p>}
          <p>{f.email} <a className="hover:text-white" href={`mailto:${company.email}`}>{company.email}</a></p>
          <p>{f.hours} {lang === 'en' ? 'Mon–Sat 08:00–17:00' : company.hours}</p>
          <p className="mt-2 flex gap-4"><a className="underline hover:text-white" href={company.mapUrl} target="_blank" rel="noopener">Google Maps</a><a className="underline hover:text-white" href={company.facebook} target="_blank" rel="noopener">Facebook</a></p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold text-white">{f.menu}</p>
          <ul className="grid grid-cols-2 gap-y-2">
            {[...navItems(lang).filter((n) => !n.adminOnly), { href: href(lang, '/faq'), label: t.nav.faq }, { href: href(lang, '/contact'), label: t.nav.contact }].map((n) => <li key={n.href}><Link className="hover:text-white" href={n.href}>{n.label}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">© {new Date().getFullYear()} {company.nameEn}</div>
    </footer>
  )
}
