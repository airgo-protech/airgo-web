'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { formatKey, MAX_COMPARE, type CompareKey } from '@/lib/compare'

export type CatalogEntry = {
  slug: string; model: string; brand: string; type: string
  sizes: { btu: number; variant: number; label: string }[]
}
type T = { slots: string[]; pickModel: string; pickSize: string; remove: string; add: string; share: string; copied: string }

const field = 'w-full rounded-xl border border-rule bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'

export function ComparePicker({ catalog, selected, t }: { catalog: CatalogEntry[]; selected: (CompareKey | null)[]; t: T }) {
  const router = useRouter()
  const pathname = usePathname()
  const [copied, setCopied] = useState(false)
  // Empty slots aren't in the URL, so the number of visible slots lives here.
  const [count, setCount] = useState(Math.max(2, selected.length))
  const slots: (CompareKey | null)[] = Array.from({ length: Math.max(count, selected.length) }, (_, i) => selected[i] ?? null)

  function go(next: (CompareKey | null)[]) {
    // slugs are [a-z0-9-] and keys use ':' — safe unencoded, and the link stays readable
    const q = next.filter(Boolean).map((k, i) => `m${i + 1}=${formatKey(k!)}`).join('&')
    router.replace(`${pathname}${q ? `?${q}` : ''}`, { scroll: false })
  }
  const set = (i: number, k: CompareKey | null) => {
    const n = [...slots]; n[i] = k
    if (!k) setCount(Math.max(2, slots.length - 1)) // removing closes the slot
    go(n)
  }
  const byType = Object.entries(catalog.reduce<Record<string, CatalogEntry[]>>((a, c) => { (a[c.type] ??= []).push(c); return a }, {}))

  return (
    <div>
      <div className={`grid gap-3 ${slots.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {slots.map((k, i) => {
          const entry = k && catalog.find((c) => c.slug === k.slug)
          return (
            <div key={i} className="rounded-2xl border border-rule bg-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-brand">{t.slots[i]}</span>
                {k && <button type="button" onClick={() => set(i, null)} className="text-xs text-muted hover:text-brand">{t.remove} ✕</button>}
              </div>
              <select aria-label={t.slots[i]} className={field} value={k?.slug ?? ''}
                onChange={(e) => { const c = catalog.find((x) => x.slug === e.target.value); set(i, c ? { slug: c.slug, btu: c.sizes[0].btu, variant: c.sizes[0].variant } : null) }}>
                <option value="">{t.pickModel}</option>
                {byType.map(([type, items]) => (
                  <optgroup key={type} label={type}>
                    {items.map((c) => <option key={c.slug} value={c.slug}>{c.brand} {c.model}</option>)}
                  </optgroup>
                ))}
              </select>
              {entry && (
                <select aria-label={`${t.slots[i]} ${t.pickSize}`} className={`${field} mt-2`} value={`${k!.btu}:${k!.variant}`}
                  onChange={(e) => { const [b, v] = e.target.value.split(':').map(Number); set(i, { slug: entry.slug, btu: b, variant: v }) }}>
                  {entry.sizes.map((s) => <option key={`${s.btu}:${s.variant}`} value={`${s.btu}:${s.variant}`}>{s.label}</option>)}
                </select>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {slots.length < MAX_COMPARE && <button type="button" onClick={() => setCount(slots.length + 1)} className="btn btn-ghost !py-2 text-sm">{t.add}</button>}
        {selected.filter(Boolean).length >= 2 && (
          <button type="button" className="btn btn-ghost !py-2 text-sm"
            onClick={async () => { try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch {} }}>
            {copied ? `✓ ${t.copied}` : t.share}
          </button>
        )}
      </div>
    </div>
  )
}
