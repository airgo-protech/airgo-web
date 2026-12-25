import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/db'
import { getProductPaths } from '@/lib/catalog'
import { productPath } from '@/lib/productPath'
import { getIndexedSizePages, sizePath } from '@/lib/btu'
import { SITE_URL } from '@/lib/site'
import { CATALOG_OPEN, isCatalogPath } from '@/lib/catalogOpen'
import { href, locales } from '@/lib/i18n'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [brands, products, articles, sizes] = await Promise.all([
    prisma.brand.findMany({ select: { slug: true } }),
    getProductPaths(),
    prisma.article.findMany({ where: { hidden: false }, select: { slug: true, updatedAt: true } }),
    getIndexedSizePages(),
  ])
  const pages: { path: string; priority: number; lastModified?: Date }[] = [
    ...['/', '/products', '/compare', '/articles', '/brands', '/project-work', '/projects', '/about', '/faq', '/contact'].map((path) => ({ path, priority: path === '/' ? 1 : 0.8 })),
    ...sizes.map((x) => ({ path: sizePath(x), priority: 0.7 })),
    ...brands.map((b) => ({ path: `/brands/${b.slug}`, priority: 0.8 })),
    ...products.flatMap((p) => (p.specs.length ? p.specs.map((s) => s.btu) : [undefined]).map((btu) => ({ path: productPath(p, btu), priority: 0.7, lastModified: p.updatedAt }))),
  ].filter((p) => CATALOG_OPEN || !isCatalogPath(p.path))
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
