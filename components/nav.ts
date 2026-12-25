import { getDict, href, type Locale } from '@/lib/i18n'
import { CATALOG_OPEN } from '@/lib/catalogOpen'

/** `adminOnly`: catalogue links while the catalogue is switched off; render them inside StaffOnly. */
export type NavItem = { href: string; label: string; adminOnly?: boolean }

export function navItems(lang: Locale): NavItem[] {
  const n = getDict(lang).nav
  // project work leads; the product catalogue supports it
  return [
    { href: href(lang, '/project-work'), label: n.projectWork },
    { href: href(lang, '/projects'), label: n.projects },
    { href: href(lang, '/products'), label: n.products, adminOnly: !CATALOG_OPEN },
    { href: href(lang, '/brands'), label: n.brands, adminOnly: !CATALOG_OPEN },
    { href: href(lang, '/compare'), label: n.compare, adminOnly: !CATALOG_OPEN },
    { href: href(lang, '/articles'), label: n.articles },
    { href: href(lang, '/about'), label: n.about },
  ]
}
