'use client'
import { Fragment, useEffect, useRef, useState } from 'react'
import { nf, specSections, type PublicSpec } from './specRows'

export type { PublicSpec } from './specRows'

export function SpecTable({ specs, lang, title, note }: { specs: PublicSpec[]; lang: 'th' | 'en'; title: string; note: string }) {
  const en = lang === 'en'
  const [selected, setSelected] = useState<number | null>(null) // BTU
  const [expanded, setExpanded] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)

  const all = specSections(en).map((sec) => ({ ...sec, rows: sec.rows.filter((r) => specs.some(r.has)) })).filter((sec) => sec.rows.length)
  const visible = expanded ? all : all.slice(0, 1)
  const sizes = [...new Set(specs.map((s) => s.btu))]

  // Centre the chosen size's column inside the table's own horizontal scroller
  // (scrollLeft only — scrollIntoView would also jump the page vertically).
  useEffect(() => {
    if (selected == null || !scroller.current) return
    const box = scroller.current
    const cell = box.querySelector<HTMLElement>(`[data-btu="${selected}"]`)
    if (!cell) return
    // centre within the part of the table not covered by the sticky label column
    const sticky = box.querySelector<HTMLElement>('thead th')?.offsetWidth ?? 0
    const b = box.getBoundingClientRect(), c = cell.getBoundingClientRect()
    const target = b.left + sticky + (b.width - sticky) / 2
    box.scrollTo({ left: box.scrollLeft + (c.left + c.width / 2) - target, behavior: 'smooth' })
  }, [selected, expanded])

  function pick(btu: number) {
    const next = selected === btu ? null : btu
    setSelected(next)
    // pre-fill the quote form's BTU select on the same page
    const sel = document.querySelector<HTMLSelectElement>('#quote select[name=btu]')
    if (sel && next != null && [...sel.options].some((o) => o.value === String(next))) sel.value = String(next)
  }

  if (!specs.length) return null
  const on = (s: PublicSpec) => s.btu === selected
  // Some sizes come with two condensing units (1-phase / 3-phase): label the columns.
  const dupSizes = new Set(specs.map((s) => s.btu).filter((b, i, a) => a.indexOf(b) !== i))
  const phase = (s: PublicSpec) => {
    if (!dupSizes.has(s.btu)) return ''
    const ph = (s.outdoorPowerSourceVPhHz || s.powerSourceOverallVPhHz || s.powerSourceVPhHz).split('/')[1]
    return ph === '1' ? (en ? 'Single-phase' : 'ไฟ 1 เฟส') : ph === '3' ? (en ? 'Three-phase' : 'ไฟ 3 เฟส') : s.unitModel.split('/').pop()?.trim() ?? ''
  }
  let zebra = 0

  return (
    <section className="mt-14" aria-labelledby="spec-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="spec-title" className="text-2xl font-bold text-heading">{title}</h2>
        <p className="text-sm text-muted">{en ? 'Tap a size to compare' : 'กดเลือกขนาดเพื่อดูสเปก'}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={en ? 'Sizes' : 'ขนาด'}>
        {sizes.map((b) => (
          <button key={b} type="button" onClick={() => pick(b)} aria-pressed={selected === b}
            className={`border px-4 py-2 text-sm font-semibold transition ${selected === b ? 'border-brand bg-brand-fill text-white shadow-md' : 'border-rule bg-card text-ink hover:border-brand hover:text-brand'}`}>
            {nf(b)} BTU
          </button>
        ))}
      </div>

      <div ref={scroller} className="isolate mt-4 overflow-x-auto rounded-2xl border border-rule bg-card">
        <table className="w-full text-sm" style={{ fontVariantNumeric: 'tabular-nums' }}>
          <thead>
            <tr className="border-b border-rule">
              <th scope="col" className="sticky left-0 z-20 w-[124px] min-w-[124px] bg-surface px-3 py-3 text-left text-xs font-semibold text-muted md:w-auto md:min-w-[230px] md:px-4 md:text-sm">{en ? 'Size' : 'ขนาด'}</th>
              {specs.map((s) => (
                <th key={s.id} scope="col" data-btu={s.btu}
                  className={`min-w-[150px] px-3 py-3 text-center font-bold transition-colors ${on(s) ? 'bg-brand-fill text-white' : 'bg-surface text-heading'}`}>
                  <button type="button" onClick={() => pick(s.btu)} className="w-full">
                    {nf(s.btu)} BTU
                    {phase(s) && <span className={`mt-0.5 block text-[11px] font-medium ${on(s) ? 'text-white/85' : 'text-muted'}`}>{phase(s)}</span>}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((sec) => (
              <Fragment key={sec.title}>
                {expanded && (
                  <tr className="bg-brand-soft">
                    <th scope="rowgroup" className="sticky left-0 z-10 bg-brand-soft px-4 py-2 text-left text-xs font-bold uppercase tracking-wide text-brand">{sec.title}</th>
                    <td colSpan={specs.length} className="bg-brand-soft" />
                  </tr>
                )}
                {sec.rows.map((row) => {
                  const bg = zebra++ % 2 ? 'bg-surface' : 'bg-card'
                  return (
                    <tr key={sec.title + row.label} className={bg}>
                      <th scope="row" className={`sticky left-0 z-10 border-r border-rule px-3 py-2.5 text-left text-xs font-medium text-muted md:px-4 md:text-sm ${bg}`}>{row.label}</th>
                      {specs.map((s) => (
                        <td key={s.id} data-btu={s.btu}
                          className={`max-w-[200px] px-3 py-2.5 text-center text-[13px] transition-colors ${on(s) ? 'bg-brand-soft font-semibold text-heading shadow-[inset_2px_0_0_var(--brand-fill),inset_-2px_0_0_var(--brand-fill)]' : 'text-ink'}`}>
                          {row.render(s)}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">{note}</p>
        {all.length > 1 && (
          <button type="button" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded}
            className="btn btn-ghost !py-2 text-sm">
            {expanded ? (en ? 'Show less ▴' : 'ย่อสเปก ▴') : (en ? `Full specifications (${all.reduce((n, s) => n + s.rows.length, 0)} items) ▾` : `ดูสเปกเต็ม (${all.reduce((n, s) => n + s.rows.length, 0)} รายการ) ▾`)}
          </button>
        )}
      </div>
    </section>
  )
}
