'use client'
import Link from 'next/link'
import { useState } from 'react'
import { usePathname } from 'next/navigation'

export function MobileMenu({ items, label }: { items: { href: string; label: string }[]; label: string }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const [prev, setPrev] = useState(pathname)
  if (pathname !== prev) { setPrev(pathname); setOpen(false) }
  return (
    <div className="xl:hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={label} className="grid size-10 place-items-center rounded-lg border border-rule text-ink">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <nav className="absolute inset-x-0 top-16 border-b border-rule bg-page shadow-lg" aria-label={label}>
          <ul className="container-x py-2">
            {items.map((n) => (
              <li key={n.href}><Link href={n.href} className="block rounded-lg px-2 py-3 font-medium text-ink hover:bg-surface">{n.label}</Link></li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}
