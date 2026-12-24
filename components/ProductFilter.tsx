'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'

// Brand + system (Inverter / Fixed speed) filter for the /products list. The page
// stays static: cards are server-rendered with data-pf-* attributes and this only
// shows/hides them (and the categories left empty). The choice is kept in the URL
// (?brand=daikin&system=inverter) so a filtered list can be shared. The brand row stays
// under the header while scrolling, together with the category links passed as children.
type T = { brand: string; system: string; all: string; inverter: string; fixed: string; count: string; none: string }

export function ProductFilter({ brands, rootId, t, children }: { brands: { slug: string; name: string }[]; rootId: string; t: T; children: ReactNode }) {
  const [brand, setBrand] = useState('')
  const [system, setSystem] = useState('')
  const [shown, setShown] = useState<number | null>(null)
  const bar = useRef<HTMLDivElement>(null)
  const picked = useRef(false)

  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const b = q.get('brand') ?? '', s = q.get('system') ?? ''
    if (brands.some((x) => x.slug === b)) setBrand(b)
    if (s === 'inverter' || s === 'fixed') setSystem(s)
  }, [brands])

  useEffect(() => {
    const root = document.getElementById(rootId)
    if (!root) return
    // Picking a brand halfway down the list: stay at the category being viewed, since
    // hiding cards moves everything below them.
    const edge = (bar.current?.getBoundingClientRect().bottom ?? 0) + 40
    const jump = picked.current && root.getBoundingClientRect().top < edge - 40
    const viewing = jump ? [...root.querySelectorAll<HTMLElement>('[data-pf-section]:not([hidden])')].findLast((sec) => sec.getBoundingClientRect().top < edge) : undefined
    picked.current = false
    let n = 0
    root.querySelectorAll<HTMLElement>('[data-pf-brand]').forEach((el) => {
      const ok = (!brand || el.dataset.pfBrand === brand) && (!system || (el.dataset.pfInv === '1') === (system === 'inverter'))
      el.hidden = !ok
      if (ok) n++
    })
    root.querySelectorAll<HTMLElement>('[data-pf-section]').forEach((sec) => {
      const empty = !sec.querySelector('[data-pf-brand]:not([hidden])')
      sec.hidden = empty
      document.querySelectorAll<HTMLElement>(`[data-pf-nav="${sec.id}"]`).forEach((a) => { a.hidden = empty })
    })
    if (jump) (viewing && !viewing.hidden ? viewing : root).scrollIntoView({ behavior: 'instant' })
    setShown(n)
    const q = new URLSearchParams(location.search)
    if (brand) q.set('brand', brand); else q.delete('brand')
    if (system) q.set('system', system); else q.delete('system')
    const qs = q.toString()
    history.replaceState(history.state, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`)
  }, [brand, system, rootId])

  const chip = (on: boolean) =>
    `shrink-0 border px-3 py-1.5 text-sm transition ${on ? 'border-brand bg-brand font-semibold text-white' : 'border-rule text-ink hover:border-brand hover:text-brand'}`
  const pickBrand = (slug: string) => { picked.current = slug !== brand; setBrand(slug) }
  return (
    <>
      <div className="container-x flex flex-wrap items-center gap-x-5 gap-y-2 pb-4 pt-6">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.system}>
          <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-muted">{t.system}</span>
          {([['', t.all], ['inverter', t.inverter], ['fixed', t.fixed]] as const).map(([v, l]) => (
            <button key={v} type="button" aria-pressed={system === v} onClick={() => setSystem(v)} className={chip(system === v)}>{l}</button>
          ))}
        </div>
        {shown != null && <p className="text-sm text-muted" aria-live="polite">{shown ? t.count.replace('{n}', String(shown)) : t.none}</p>}
      </div>
      <div ref={bar} className="sticky top-16 z-30 border-y border-rule bg-page/95 backdrop-blur">
        <div className="container-x flex items-center gap-1.5 overflow-x-auto pt-3" role="group" aria-label={t.brand}>
          <span className="mr-1 shrink-0 text-xs font-semibold uppercase tracking-wide text-muted">{t.brand}</span>
          <button type="button" aria-pressed={!brand} onClick={() => pickBrand('')} className={chip(!brand)}>{t.all}</button>
          {brands.map((b) => <button key={b.slug} type="button" aria-pressed={brand === b.slug} onClick={() => pickBrand(b.slug)} className={chip(brand === b.slug)}>{b.name}</button>)}
        </div>
        {children}
      </div>
    </>
  )
}
