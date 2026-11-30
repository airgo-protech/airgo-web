'use client'
import { useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'

// Re-applies the stored theme after client-side navigations that re-render
// <html> (e.g. switching language swaps the root layout's [lang] param).
export function ThemeSync() {
  const pathname = usePathname()
  useLayoutEffect(() => {
    try {
      const t = localStorage.getItem('airgo-theme')
      if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t
    } catch {}
  }, [pathname])
  return null
}
