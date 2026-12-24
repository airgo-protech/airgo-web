// Address of a product page: /products/<brand>/<model>/<system>/<btu>,
// e.g. /products/tasaki/fwee-i-af1m/inverter/9000. The size at the end is the one the page opens with.
type PathProduct = { slug: string; inverter: boolean; brand: { slug: string } }
type PricedSize = { btu: number; pricePublic: number | null }

/** The cheapest size (the smaller one on a tie): where a link without a size leads. */
export const defaultBtu = (specs: PricedSize[]) =>
  [...specs].sort((a, b) => (a.pricePublic ?? Infinity) - (b.pricePublic ?? Infinity) || a.btu - b.btu)[0]?.btu

/** The model as the address shows it: slugs that start with the brand (daikin-fha-dv2s) don't repeat it. */
export const modelPath = (p: Pick<PathProduct, 'slug' | 'brand'>) =>
  p.slug.startsWith(`${p.brand.slug}-`) ? p.slug.slice(p.brand.slug.length + 1) : p.slug

/** A product without sizes yet has no size in its address. */
export const productPath = (p: PathProduct, btu?: number) =>
  `/products/${[p.brand.slug, modelPath(p), p.inverter ? 'inverter' : 'fixspeed', btu].filter(Boolean).join('/')}`
