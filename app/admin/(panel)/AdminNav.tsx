'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function AdminNav({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname()
  const active = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href))
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:space-y-1 md:px-3">
      {items.map((i) => (
        <Link key={i.href} href={i.href}
          className={`block shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${active(i.href) ? 'bg-brand-soft text-brand' : 'text-ink/80 hover:bg-surface'}`}>
          {i.label}
        </Link>
      ))}
    </nav>
  )
}
