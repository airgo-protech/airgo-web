import { getDict, href, type Locale } from '@/lib/i18n'

export function navItems(lang: Locale) {
  const n = getDict(lang).nav
  return [
    { href: href(lang, '/products'), label: n.products },
    { href: href(lang, '/compare'), label: n.compare },
    { href: href(lang, '/brands/tasaki'), label: n.tasaki },
    { href: href(lang, '/brands'), label: n.brands },
    { href: href(lang, '/project-work'), label: n.projectWork },
    { href: href(lang, '/projects'), label: n.projects },
    { href: href(lang, '/articles'), label: n.articles },
    { href: href(lang, '/about'), label: n.about },
  ]
}
