'use client'
import { createContext, useContext, useEffect, useState } from 'react'

// The size chosen on a product page, shared by the price reel, the spec table, the quote form
// and the address: /products/tasaki/fwee-i-af1m/inverter/9000 opens with 9,000 BTU chosen, and
// choosing another size changes the end of the address, so a copied link opens on that size.
// id says which unit when one size comes in several (1-phase / 3-phase): ?unit=<id>.
type Size = { btu: number; id?: string }
type Choose = (btu: number, id?: string) => void
const Ctx = createContext<{ size: Size | null; choose: Choose }>({ size: null, choose: () => {} })
export const useSize = () => useContext(Ctx)

const retitle = (btu: number) => { document.title = document.title.replace(/[\d,]+ BTU/, `${btu.toLocaleString('en-US')} BTU`) }

/** pre-fill the quote form's BTU select on the same page */
function fillQuote(btu: number) {
  const sel = document.querySelector<HTMLSelectElement>('#quote select[name=btu]')
  if (sel && [...sel.options].some((o) => o.value === String(btu))) sel.value = String(btu)
}

/** `btu`: the size in the address. `sizes`: the units on this page. */
export function SizeChoice({ btu: first, sizes, children }: { btu?: number; sizes: { id: string; btu: number }[]; children: React.ReactNode }) {
  const [size, setSize] = useState<Size | null>(first ? { btu: first } : null)
  const choose: Choose = (btu, id) => {
    setSize({ btu, id })
    fillQuote(btu)
    const several = sizes.filter((s) => s.btu === btu).length > 1
    const q = new URLSearchParams(location.search)
    if (id && several) q.set('unit', id)
    else q.delete('unit')
    const to = `${location.pathname.replace(/\/\d+$/, `/${btu}`)}${q.size ? `?${q}` : ''}${location.hash}`
    if (to === location.pathname + location.search + location.hash) return
    // null, not history.state: Next then notices the new address (the language button follows it)
    history.replaceState(null, '', to)
    retitle(btu)
  }
  useEffect(() => {
    // The address may already name another size than the page was made for: coming back with the browser's back button.
    const inAddress = Number(location.pathname.match(/\/(\d+)$/)?.[1])
    const unit = sizes.find((s) => s.id === new URLSearchParams(location.search).get('unit') && s.btu === inAddress)
    const btu = sizes.find((s) => s.btu === inAddress)?.btu ?? first
    if (!btu) return
    fillQuote(btu)
    if (unit || btu !== first) setSize({ btu, id: unit?.id })
    if (btu !== first) retitle(btu)
    // only when the page opens: later choices are the visitor's own
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return <Ctx value={{ size, choose }}>{children}</Ctx>
}
