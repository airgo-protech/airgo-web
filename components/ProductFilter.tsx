'use client'
import { useEffect, useState } from 'react'

// Brand + system (Inverter / Fixed speed) filter for the /products list. The page
// stays static: cards are server-rendered with data-pf-* attributes and this only
// shows/hides them (and the categories left empty). The choice is kept in the URL
// (?brand=daikin&system=inverter) so a filtered list can be shared.
type T = { brand: string; system: string; all: string; inverter: string; fixed: string; count: string; none: string }

export function ProductFilter({ brands, rootId, t }: { brands: { slug: string; name: string }[]; rootId: string; t: T }) {
  const [brand, setBrand] = useState('')
  const [system, setSystem] = useState('')
  const [shown, setShown] = useState<number | null>(null)

  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const b = q.get('brand') ?? '', s = q.get('system') ?? ''
    if (brands.some((x) => x.slug === b)) setBrand(b)
    if (s === 'inverter' || s === 'fixed') setSystem(s)
  }, [brands])

  useEffect(() => {
    const root = document.getElementById(rootId)
    if (!root) return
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
    setShown(n)
    const q = new URLSearchParams(location.search)
    if (brand) q.set('brand', brand); else q.delete('brand')
    if (system) q.set('system', system); else q.delete('system')
    const qs = q.toString()
    history.replaceState(history.state, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`)
  }, [brand, system, rootId])

  const chip = (on: boolean) =>
    `shrink-0 border px-3 py-1.5 text-sm transition ${on ? 'border-brand bg-brand font-semibold text-white' : 'border-rule text-ink hover:border-brand hover:text-brand'}`
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.brand}>
        <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-muted">{t.brand}</span>
        <button type="button" aria-pressed={!brand} onClick={() => setBrand('')} className={chip(!brand)}>{t.all}</button>
        {brands.map((b) => <button key={b.slug} type="button" aria-pressed={brand === b.slug} onClick={() => setBrand(b.slug)} className={chip(brand === b.slug)}>{b.name}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.system}>
        <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-muted">{t.system}</span>
        {([['', t.all], ['inverter', t.inverter], ['fixed', t.fixed]] as const).map(([v, l]) => (
          <button key={v} type="button" aria-pressed={system === v} onClick={() => setSystem(v)} className={chip(system === v)}>{l}</button>
        ))}
      </div>
      {shown != null && <p className="text-sm text-muted" aria-live="polite">{shown ? t.count.replace('{n}', String(shown)) : t.none}</p>}
    </div>
  )
}
