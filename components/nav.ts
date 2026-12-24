import { getDict, href, type Locale } from '@/lib/i18n'
import { CATALOG_OPEN } from '@/lib/catalogOpen'

export function navItems(lang: Locale) {
  const n = getDict(lang).nav
  // project work leads; the product catalogue supports it
  return [
    { href: href(lang, '/project-work'), label: n.projectWork },
    { href: href(lang, '/projects'), label: n.projects },
    ...(CATALOG_OPEN ? [
      { href: href(lang, '/products'), label: n.products },
      { href: href(lang, '/brands'), label: n.brands },
      { href: href(lang, '/compare'), label: n.compare },
    ] : []),
    { href: href(lang, '/articles'), label: n.articles },
    { href: href(lang, '/about'), label: n.about },
  ]
}
