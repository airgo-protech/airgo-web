'use client'
import { useCallback, useEffect, useRef } from 'react'
import { useSize } from './SizeChoice'
import { nf, phaseLabel, type PublicSpec } from './specRows'

const ROW = 64 // px, height of one row of the reel; three rows are visible

type Labels = { price: string; full: string; ask: string }

/** Slot-machine reel of sizes and their retail prices: the row that stops on the middle
 *  line is the chosen size, shared with the spec table and the quote form.
 *  Units of one size at the same price share a row; when the prices differ, each
 *  says which unit it is (1-phase / 3-phase, or the model code).
 *  Without showPrices it only chooses the size, and each row links to the quote form. */
export function PriceList({ specs, en, showPrices, labels }: { specs: PublicSpec[]; en: boolean; showPrices: boolean; labels: Labels }) {
  const { size, choose } = useSize()
  const reel = useRef<HTMLUListElement>(null)
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined)
  const placed = useRef(false)

  const samePrice = (a: PublicSpec, b: PublicSpec) => a.btu === b.btu && a.pricePublic === b.pricePublic && a.priceFull === b.priceFull
  const rank = (s: PublicSpec) => s.pricePublic ?? Infinity
  const rows = specs
    .filter((s, i) => specs.findIndex((x) => samePrice(x, s)) === i)
    .sort((a, b) => a.btu - b.btu || (rank(a) < rank(b) ? -1 : 1))
  const unit = (s: PublicSpec) => {
    const same = rows.filter((x) => x.btu === s.btu)
    if (same.length < 2) return ''
    return new Set(same.map((x) => phaseLabel(x, en))).size === same.length ? phaseLabel(s, en) : s.unitModel
  }

  // Nothing chosen yet: rest on the cheapest size. A size chosen without saying which unit: its cheapest one.
  const chosen = size?.id ? specs.find((s) => s.id === size.id) : undefined
  const at = Math.max(0, !size
    ? rows.reduce((low, r, i) => (rank(r) < rank(rows[low]) ? i : low), 0)
    : rows.findIndex((r) => (chosen ? samePrice(r, chosen) : r.btu === size.btu)))

  /** Curve the rows away from the middle line, like a drum. Styles the inner element: the row itself is the snap target. */
  const curve = useCallback(() => {
    const el = reel.current
    if (!el) return
    ;[...el.children].forEach((li, i) => {
      const d = Math.max(-2, Math.min(2, i - el.scrollTop / ROW))
      const face = li.firstElementChild as HTMLElement
      face.style.transform = `perspective(400px) rotateX(${-d * 38}deg) scale(${1 - Math.abs(d) * 0.12})`
      face.style.opacity = String(1 - Math.min(1, Math.abs(d)) * 0.6)
    })
  }, [])

  const spinTo = (i: number, smooth = true) => {
    const still = !smooth || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    reel.current?.scrollTo({ top: Math.max(0, Math.min(rows.length - 1, i)) * ROW, behavior: still ? 'instant' : 'smooth' })
  }

  // Follow a size chosen elsewhere (the spec table).
  useEffect(() => {
    if (reel.current && Math.round(reel.current.scrollTop / ROW) !== at) spinTo(at, placed.current)
    placed.current = true
    curve()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, curve])
  useEffect(() => () => clearTimeout(settle.current), [])

  function onScroll() {
    curve()
    clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      const i = Math.round((reel.current?.scrollTop ?? 0) / ROW)
      if (rows[i] && i !== at) choose(rows[i].btu, rows[i].id)
    }, 120)
  }

  if (!rows.length || (showPrices && !specs.some((s) => s.pricePublic != null))) return null
  const now = rows[at]
  const baht = (s: PublicSpec) => (s.pricePublic == null ? labels.ask : `฿${nf(s.pricePublic)}`)
  const arrow = 'grid flex-1 place-items-center border border-rule bg-card text-ink transition hover:border-brand hover:text-brand disabled:opacity-30'

  return (
    <div className="mt-5">
      <p className="flex items-baseline justify-between gap-3 text-muted">
        {showPrices ? labels.price : en ? 'Size' : 'ขนาด'}
        {rows.length > 1 && <span className="text-xs">{en ? 'Scroll to choose a size' : 'เลื่อนเพื่อเลือกขนาด BTU'}</span>}
      </p>
      <p aria-live="polite" className="sr-only">{nf(now.btu)} BTU {unit(now)} {baht(now)}</p>
      <div className="mt-2 flex gap-2">
        <div className="relative box-content min-w-0 flex-1 overflow-hidden border border-rule bg-surface" style={{ height: rows.length > 1 ? ROW * 3 : ROW }}>
          {/* the middle line */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 border-y-2 border-brand bg-card" style={{ top: rows.length > 1 ? ROW : 0, height: ROW }} />
          <ul ref={reel} onScroll={onScroll} tabIndex={0} aria-label={showPrices ? (en ? 'Price by size' : 'ราคาแต่ละขนาด') : en ? 'Sizes' : 'ขนาด'}
            className="relative h-full snap-y snap-mandatory overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ paddingBlock: rows.length > 1 ? ROW : 0, fontVariantNumeric: 'tabular-nums' }}>
            {rows.map((s, i) => (
              <li key={s.id} data-size={s.btu} aria-current={i === at} onClick={() => spinTo(i)} className="snap-center cursor-pointer" style={{ height: ROW }}>
                <div className="grid h-full grid-cols-2 items-center divide-x divide-rule">
                  <span className="px-2 text-center font-semibold leading-tight text-heading md:text-lg">
                    {nf(s.btu)} BTU
                    {unit(s) && <span className="block text-xs font-normal text-muted">{unit(s)}</span>}
                  </span>
                  <span className="px-2 text-center leading-tight">
                    {showPrices
                      ? <strong className="text-2xl font-bold text-brand">{baht(s)}</strong>
                      : <a href="#quote" tabIndex={i === at ? undefined : -1} className="font-bold text-brand hover:underline">{labels.ask} →</a>}
                    {s.pricePublic != null && s.priceFull != null && s.priceFull > s.pricePublic && <s aria-label={`${labels.full} ฿${nf(s.priceFull)}`} className="block text-xs text-muted">฿{nf(s.priceFull)}</s>}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        {rows.length > 1 && (
          <div className="flex w-11 shrink-0 flex-col gap-2">
            <button type="button" className={arrow} disabled={at === 0} onClick={() => spinTo(at - 1)} aria-label={en ? 'Smaller size' : 'ขนาดเล็กลง'}>▲</button>
            <button type="button" className={arrow} disabled={at === rows.length - 1} onClick={() => spinTo(at + 1)} aria-label={en ? 'Larger size' : 'ขนาดใหญ่ขึ้น'}>▼</button>
          </div>
        )}
      </div>
    </div>
  )
}
