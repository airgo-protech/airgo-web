'use client'
import { useSyncExternalStore } from 'react'

const KEY = 'airgo-theme'
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

// The theme actually showing: an explicit choice on <html data-theme>, else the OS setting.
function current(): 'light' | 'dark' {
  const set = document.documentElement.dataset.theme
  if (set === 'light' || set === 'dark') return set
  return media().matches ? 'dark' : 'light'
}
function subscribe(cb: () => void) {
  const mq = media()
  mq.addEventListener('change', cb)
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => { mq.removeEventListener('change', cb); mo.disconnect() }
}

export function ThemeToggle({ labels }: { labels: { light: string; dark: string; toggle: string } }) {
  const theme = useSyncExternalStore(subscribe, current, () => 'light' as const)
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.dataset.theme = next
        try { localStorage.setItem(KEY, next) } catch {}
      }}
      aria-label={next === 'dark' ? labels.dark : labels.light}
      title={labels.toggle}
      className="grid size-10 place-items-center rounded-lg border border-rule text-ink hover:border-brand hover:text-brand"
    >
      {theme === 'dark' ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
      )}
    </button>
  )
}
