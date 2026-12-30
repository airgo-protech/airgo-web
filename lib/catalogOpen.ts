// The catalogue switch. Prices and models are updated every year-end; while that is going on,
// set this to false and visitors see no products, brands, comparison or prices anywhere:
// the menus, home page, sitemap and llms.txt leave them out, and their addresses show
// app/[lang]/catalog-update instead (proxy.ts). Signed-in admins still open every page and
// see its menu links, so products can be edited and checked. Set it back to true to show everything again.
// Typed as boolean, so both sides of each check stay type-checked.
export const CATALOG_OPEN: boolean = true

// The price switch, for showing the catalogue before the new prices are ready. While false, no
// public page carries a retail or crossed-out price: "ask for a price" stands in their place, and
// the price-level badges are left out too. Prices are removed on the server, so they are not in the
// page source, structured data or llms.txt either. The back office still shows and edits them.
export const SHOW_PRICES: boolean = false

// The two notes beside the products: what installation costs (InstallNote) and the wholesale offer
// from 3 units (BulkPriceNote). Off for now, on every catalogue page; the texts are kept.
// The installation text also leaves /faq and llms.txt while this is false.
export const SHOW_OFFER_NOTES: boolean = false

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
