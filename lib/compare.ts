// /compare?m1=<slug>:<btu>:<variant>&m2=…&m3=…  (variant = 0-based index among
// rows of the same BTU, sorted by unitModel — e.g. 1-phase / 3-phase condensers)
export const MAX_COMPARE = 3

export type CompareKey = { slug: string; btu: number; variant: number }

export function parseKey(v: string | string[] | undefined): CompareKey | null {
  if (typeof v !== 'string') return null
  const [slug, btu, variant = '0'] = v.split(':')
  const b = parseInt(btu, 10), n = parseInt(variant, 10)
  if (!/^[a-z0-9-]{1,80}$/.test(slug ?? '') || !Number.isFinite(b) || !Number.isFinite(n)) return null
  return { slug, btu: b, variant: n }
}

export const formatKey = (k: CompareKey) => `${k.slug}:${k.btu}:${k.variant}`
