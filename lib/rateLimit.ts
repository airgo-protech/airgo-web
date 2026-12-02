// Best-effort in-memory rate limiter (sliding window per key).
// State lives in one server instance, so with several instances the effective
// limit is a multiple of `max`; good enough to stop a single client flooding
// the analytics collector or the quote form without adding Redis.
const buckets = new Map<string, number[]>()
let lastSweep = 0

export function rateLimited(key: string, max: number, windowMs: number) {
  const now = Date.now()
  if (now - lastSweep > 60_000) {
    lastSweep = now
    for (const [k, hits] of buckets) if (!hits.length || now - hits[hits.length - 1] > 10 * 60_000) buckets.delete(k)
  }
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs)
  const limited = hits.length >= max
  if (!limited) hits.push(now)
  buckets.set(key, hits)
  return limited
}

/** Client IP from the proxy headers (Vercel sets x-forwarded-for). */
export const ipOf = (h: Headers) => (h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? '').trim().slice(0, 64)
