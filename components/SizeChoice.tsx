'use client'
import { createContext, useContext, useState } from 'react'

// The size chosen on a product page, shared by the price reel and the spec table.
// id says which unit when one size comes in several (1-phase / 3-phase).
type Size = { btu: number; id?: string }
type Choose = (btu: number, id?: string) => void
const Ctx = createContext<{ size: Size | null; choose: Choose; toggle: Choose }>({ size: null, choose: () => {}, toggle: () => {} })
export const useSize = () => useContext(Ctx)

export function SizeChoice({ children }: { children: React.ReactNode }) {
  const [size, setSize] = useState<Size | null>(null)
  const choose: Choose = (btu, id) => {
    setSize({ btu, id })
    // pre-fill the quote form's BTU select on the same page
    const sel = document.querySelector<HTMLSelectElement>('#quote select[name=btu]')
    if (sel && [...sel.options].some((o) => o.value === String(btu))) sel.value = String(btu)
  }
  /** Choosing the same size again clears the choice. */
  const toggle: Choose = (btu, id) => (size?.btu === btu && (!id || size.id === id) ? setSize(null) : choose(btu, id))
  return <Ctx value={{ size, choose, toggle }}>{children}</Ctx>
}
