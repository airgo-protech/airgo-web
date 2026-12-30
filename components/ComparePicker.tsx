'use client'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { BrandLogo } from './BrandLogo'
import { track } from './Analytics'
import { formatKey, MAX_COMPARE, type CompareKey } from '@/lib/compare'

export type CatalogEntry = {
  slug: string; model: string; brand: string; type: string; name: string; image: string; range: string; inverter: boolean
  sizes: { btu: number; variant: number; label: string }[]
}
type Brand = { name: string; slug: string; logo: string; count: number }
type T = {
  slots: string[]; pickBrand: string; noModels: string; pickModel: string; pickSize: string; choose: string; change: string
  allTypes: string; close: string; remove: string; add: string; share: string; copied: string
}

export function ComparePicker({ catalog, brands, selected, t }: { catalog: CatalogEntry[]; brands: Brand[]; selected: (CompareKey | null)[]; t: T }) {
  const router = useRouter()
  const pathname = usePathname()
  const [copied, setCopied] = useState(false)
  const [open, setOpen] = useState<number | null>(null) // slot whose picker panel is open
  const firstWithModels = brands.find((b) => b.count)?.name ?? ''
  const [brand, setBrand] = useState(firstWithModels)
  const [type, setType] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  // Optimistic copy of the selection: chips and cards update on click instead of
  // waiting for the server round-trip; resyncs whenever the URL-driven prop changes.
  const selectedKey = selected.map((k) => (k ? formatKey(k) : '')).join('|')
  const [local, setLocal] = useState({ key: selectedKey, value: selected })
  if (local.key !== selectedKey && local.value !== selected) setLocal({ key: selectedKey, value: selected })
  const slots: (CompareKey | null)[] = Array.from({ length: MAX_COMPARE }, (_, i) => local.value[i] ?? null)

  useEffect(() => { if (open != null) panel.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [open])

  function go(next: (CompareKey | null)[]) {
    // slugs are [a-z0-9-] and keys use ':' — safe unencoded, and the link stays readable
    const q = next.filter(Boolean).map((k, i) => `m${i + 1}=${formatKey(k!)}`).join('&')
    router.replace(`${pathname}${q ? `?${q}` : ''}`, { scroll: false })
  }
  const set = (i: number, k: CompareKey | null) => {
    const n = [...slots]; n[i] = k
    if (k) track('compare', { target: k.slug })
    setLocal({ key: n.map((x) => (x ? formatKey(x) : '')).join('|'), value: n })
    go(n)
  }
  const openPicker = (i: number) => {
    const current = slots[i] && catalog.find((c) => c.slug === slots[i]!.slug)
    setBrand(current?.brand ?? firstWithModels)
    setType('')
    setOpen(i)
  }

  const models = catalog.filter((c) => c.brand === brand)
  const types = [...new Set(models.map((m) => m.type))]
  const shown = models.filter((m) => !type || m.type === type)
  const filled = slots.filter(Boolean).length

  return (
    <div>
      {/* ── the three slots ── */}
      <div className="grid gap-3 sm:grid-cols-3">
        {slots.map((k, i) => {
          const e = k && catalog.find((c) => c.slug === k.slug)
          const active = open === i
          if (!e) {
            return (
              <button key={i} type="button" onClick={() => openPicker(i)} aria-expanded={active}
                className={`group grid min-h-28 place-items-center rounded-2xl sm:min-h-56 border-2 border-dashed p-4 text-center transition ${active ? 'border-brand bg-brand-soft' : 'border-rule bg-card hover:border-brand hover:bg-brand-soft/50'}`}>
                <span>
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-surface text-2xl text-brand transition group-hover:scale-110">+</span>
                  <span className="mt-3 block font-semibold text-heading">{t.choose.replace('+ ', '')}</span>
                  <span className="text-xs text-muted">{t.slots[i]}</span>
                </span>
              </button>
            )
          }
          return (
            <div key={i} className={`flex flex-col rounded-2xl border bg-card p-3 transition ${active ? 'border-brand ring-2 ring-brand/20' : 'border-rule'}`}>
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-brand">{t.slots[i]}</span>
                <button type="button" onClick={() => { set(i, null); if (active) setOpen(null) }} aria-label={`${t.remove} ${e.model}`}
                  className="grid size-7 place-items-center rounded-full text-muted hover:bg-surface hover:text-brand">✕</button>
              </div>
              <div className="relative mt-1 h-28 rounded-xl stage sm:aspect-[16/9] sm:h-auto">
                {e.image && <Image unoptimized src={e.image} alt={`${e.brand} ${e.model}`} fill sizes="300px" className="object-contain p-3" />}
              </div>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-tasaki">{e.brand}</p>
              <p className="font-bold leading-tight text-heading">{e.model}</p>
              <p className="line-clamp-1 text-xs text-muted">{e.name}</p>
              <p className="mt-3 text-[11px] font-semibold text-muted">{t.pickSize}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {e.sizes.map((s) => {
                  const on = k.btu === s.btu && k.variant === s.variant
                  return (
                    <button key={`${s.btu}:${s.variant}`} type="button" onClick={() => set(i, { slug: e.slug, btu: s.btu, variant: s.variant })} aria-pressed={on}
                      className={`border px-2.5 py-1 text-xs font-semibold transition ${on ? 'border-brand bg-brand-fill text-white' : 'border-rule text-ink hover:border-brand hover:text-brand'}`}>
                      {s.label.replace(' BTU', '')}
                    </button>
                  )
                })}
              </div>
              <button type="button" onClick={() => (active ? setOpen(null) : openPicker(i))} className="mt-auto pt-3 text-left text-xs font-semibold text-brand hover:underline">
                {active ? t.close : `⇄ ${t.change}`}
              </button>
            </div>
          )
        })}
      </div>

      {/* ── picker panel: brand → model ── */}
      {open != null && (
        <div ref={panel} className="mt-4 scroll-mt-24 rounded-2xl border border-brand/40 bg-card p-4 shadow-lg md:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="font-bold text-heading">{t.slots[open]}</p>
            <button type="button" onClick={() => setOpen(null)} className="text-sm text-muted hover:text-brand">{t.close} ✕</button>
          </div>

          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">1 · {t.pickBrand}</p>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {brands.map((b) => {
              const on = b.name === brand
              return (
                <button key={b.name} type="button" disabled={!b.count} onClick={() => { setBrand(b.name); setType('') }} aria-pressed={on}
                  className={`logo-tile relative grid h-16 place-items-center rounded-xl border px-3 transition disabled:cursor-not-allowed ${on ? 'border-brand ring-2 ring-brand/30' : 'border-rule hover:border-brand'} ${b.count ? '' : 'opacity-40 grayscale'}`}>
                  <BrandLogo name={b.name} logo={b.logo} slug={b.slug} className="h-7 w-full" />
                  {!b.count && <span className="absolute -bottom-2 slant bg-surface px-2 text-[10px] font-medium text-muted ring-1 ring-rule">{t.noModels}</span>}
                </button>
              )
            })}
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted">2 · {t.pickModel}</p>
          {types.length > 1 && (
            <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
              {['', ...types].map((ty) => (
                <button key={ty || 'all'} type="button" onClick={() => setType(ty)} aria-pressed={type === ty}
                  className={`shrink-0 border px-3 py-1.5 text-xs font-medium transition ${type === ty ? 'border-heading bg-heading text-page' : 'border-rule text-ink hover:border-brand'}`}>
                  {ty || t.allTypes}
                </button>
              ))}
            </div>
          )}
          <div className="mt-3 grid max-h-[26rem] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-5">
            {shown.map((m) => {
              const current = slots[open]?.slug === m.slug
              const taken = !current && slots.some((s) => s?.slug === m.slug)
              return (
                <button key={m.slug} type="button"
                  onClick={() => { set(open, { slug: m.slug, btu: m.sizes[0].btu, variant: m.sizes[0].variant }); setOpen(null) }}
                  className={`flex flex-col rounded-xl border p-2 text-left transition hover:-translate-y-0.5 hover:shadow-md ${current ? 'border-brand ring-2 ring-brand/30' : 'border-rule hover:border-brand'}`}>
                  <span className="relative block aspect-[4/3] rounded-lg stage">
                    {m.image && <Image unoptimized src={m.image} alt="" fill sizes="180px" className="object-contain p-2" />}
                    {m.inverter && <span className="absolute left-1.5 top-1.5 slant bg-tasaki px-1.5 py-0.5 text-[9px] font-semibold text-white">Inverter</span>}
                    {taken && <span className="absolute right-1.5 top-1.5 slant bg-heading px-1.5 py-0.5 text-[9px] font-semibold text-page">✓</span>}
                  </span>
                  <span className="mt-1.5 text-sm font-bold leading-tight text-heading">{m.model}</span>
                  <span className="line-clamp-1 text-[11px] text-muted">{m.type}</span>
                  <span className="text-[11px] font-medium text-ink">{m.range}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {filled >= 2 && (
        <div className="mt-3 flex justify-end">
          <button type="button" className="btn btn-ghost !py-2 text-sm"
            onClick={async () => { try { await navigator.clipboard.writeText(location.href); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch {} }}>
            {copied ? `✓ ${t.copied}` : `🔗 ${t.share}`}
          </button>
        </div>
      )}
    </div>
  )
}
