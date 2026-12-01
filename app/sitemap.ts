import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/db'
import { SITE_URL } from '@/lib/site'
import { href, locales } from '@/lib/i18n'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [brands, products, articles] = await Promise.all([
    prisma.brand.findMany({ select: { slug: true } }),
    prisma.product.findMany({ where: { hidden: false }, select: { slug: true, updatedAt: true } }),
    prisma.article.findMany({ where: { hidden: false }, select: { slug: true, updatedAt: true } }),
  ])
  const pages: { path: string; priority: number; lastModified?: Date }[] = [
    ...['/', '/products', '/compare', '/articles', '/brands', '/project-work', '/projects', '/about', '/contact'].map((path) => ({ path, priority: path === '/' ? 1 : 0.8 })),
    ...brands.map((b) => ({ path: `/brands/${b.slug}`, priority: 0.8 })),
    ...products.map((p) => ({ path: `/products/${p.slug}`, priority: 0.7, lastModified: p.updatedAt })),
  ]
  const articleEntries = articles.map((a) => ({ url: `${SITE_URL}/articles/${encodeURIComponent(a.slug)}`, lastModified: a.updatedAt, priority: 0.6 }))
  // One entry per language, each listing both versions as hreflang alternates.
  return [...articleEntries, ...pages.flatMap(({ path, priority, lastModified }) =>
    locales.map((lang) => ({
      url: `${SITE_URL}${href(lang, path)}`,
      lastModified,
      priority: lang === 'th' ? priority : priority - 0.1,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}${href(l, path)}`])) },
    })),
  )]
}
