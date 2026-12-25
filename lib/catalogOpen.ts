// The catalogue switch. Prices and models are updated every year-end; while that is going on,
// set this to false and visitors see no products, brands, comparison or prices anywhere:
// the menus, home page, sitemap and llms.txt leave them out, and their addresses show
// app/[lang]/catalog-update instead (proxy.ts). Signed-in admins still open every page and
// see its menu links, so products can be edited and checked. Set it back to true to show everything again.
// Typed as boolean, so both sides of each check stay type-checked.
export const CATALOG_OPEN: boolean = false

/** Sections whose pages under /<section>/... are not part of the catalogue. */
const OTHER_SECTIONS = ['articles']

/**
 * Is this language-neutral path (/products/..., not /en/products/...) a catalogue page?
 * Price-by-size pages start with the brand (/daikin/walltype/9000) and brands are added in the
 * back office, so any deeper address counts unless its section is listed above.
 */
export function isCatalogPath(path: string) {
  const [section, ...rest] = path.split('/').filter(Boolean)
  if (['products', 'brands', 'compare'].includes(section)) return true
  return rest.length > 0 && !OTHER_SECTIONS.includes(section)
}
