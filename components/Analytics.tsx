'use client'
import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

// First-party analytics beacon (see lib/analytics.ts, app/api/t/route.ts).
// Anonymous: a random visitor id in localStorage and a session id that renews
// after 30 minutes idle or on a new ad/campaign click. No cookies, no IPs.
// Sends: pageview on every route, click on every link/button, engage (visible
// seconds + deepest scroll) when a page is left.
const VID = 'airgo-vid', SES = 'airgo-ses', IDLE = 30 * 60_000
const CAMPAIGN = ['utm_source', 'utm_medium', 'utm_campaign', 'fbclid', 'gclid'] as const
type Session = { id: string; last: number; attr: Record<string, string> }

const rid = () => (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36))
const store = {
  get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch {} },
}

function session(): Session {
  const now = Date.now()
  const q = new URLSearchParams(location.search)
  const campaign = CAMPAIGN.some((k) => q.get(k))
  let s: Session | null = null
  try { s = JSON.parse(store.get(SES) ?? 'null') } catch {}
  if (!s || now - s.last > IDLE || campaign) {
    const attr: Record<string, string> = { landing: location.pathname }
    for (const k of CAMPAIGN) if (q.get(k)) attr[k] = q.get(k)!.slice(0, 200)
    try { if (document.referrer && new URL(document.referrer).host !== location.host) attr.ref = new URL(document.referrer).hostname } catch {}
    s = { id: rid(), last: now, attr }
  }
  s.last = now
  store.set(SES, JSON.stringify(s))
  return s
}

function visitor() {
  let v = store.get(VID)
  if (!v) { v = rid(); store.set(VID, v) }
  return v
}

/** Ids for linking a quote-form lead to the visitor's journey. */
export function analyticsIds(): { sid: string; vid: string } {
  try { return { sid: JSON.parse(store.get(SES) ?? '{}').id ?? '', vid: store.get(VID) ?? '' } } catch { return { sid: '', vid: '' } }
}

/** Send a custom event (e.g. 'compare') from a client component. */
export const track = (type: string, data: Record<string, unknown> = {}) => send(type, data)

function send(type: string, data: Record<string, unknown> = {}) {
  const s = session()
  const body = JSON.stringify({ type, vid: visitor(), sid: s.id, attr: s.attr, path: location.pathname, ...data })
  try {
    if (navigator.sendBeacon?.('/api/t', new Blob([body], { type: 'application/json' }))) return
  } catch {}
  fetch('/api/t', { method: 'POST', body, keepalive: true, headers: { 'content-type': 'application/json' } }).catch(() => {})
}

/** Choosing another size on a product page changes the end of its address: still the same page view. */
const pageOf = (path: string) => path.replace(/^((?:\/en)?\/products\/.+)\/\d+$/, '$1')

export function Analytics() {
  const pathname = usePathname()
  const pageKey = pageOf(pathname)
  const page = useRef({ path: '', visibleMs: 0, since: 0, scroll: 0, sent: true })

  // engage: seconds the page was visible + deepest scroll, sent when it's left
  const flush = () => {
    const p = page.current
    if (p.sent || !p.path) return
    if (p.since) { p.visibleMs += Date.now() - p.since; p.since = 0 }
    p.sent = true
    const seconds = Math.round(p.visibleMs / 1000)
    if (seconds > 0) send('engage', { path: p.path, seconds: Math.min(seconds, 3600), scroll: p.scroll })
  }

  useEffect(() => {
    flush()
    page.current = { path: pathname, visibleMs: 0, since: document.visibilityState === 'visible' ? Date.now() : 0, scroll: 0, sent: false }
    send('pageview')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageKey])

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight
      const pct = h > 0 ? Math.round((scrollY / h) * 100) : 100
      if (pct > page.current.scroll) page.current.scroll = Math.min(100, pct)
    }
    const onVisibility = () => {
      const p = page.current
      if (document.visibilityState === 'hidden') {
        if (p.since) { p.visibleMs += Date.now() - p.since; p.since = 0 }
        flush()
      } else if (!p.since) {
        p.since = Date.now()
        if (p.sent) p.sent = false // came back to the same page: report the extra time too
      }
    }
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('a,button,summary,[data-track],[role="button"],input[type="submit"]')
      if (!el) return
      // innerText keeps the visible line breaks, so a card reads "Tasaki FWCE-AF2M …" not "TasakiFWCE-AF2M…"
      const label = (el.dataset.track || el.getAttribute('aria-label') || el.innerText || el.textContent || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim().slice(0, 80)
      let href = ''
      if (el instanceof HTMLAnchorElement && el.href) {
        try { const u = new URL(el.href); href = u.host === location.host ? u.pathname + u.hash : u.protocol === 'http:' || u.protocol === 'https:' ? u.host + u.pathname : u.protocol.replace(':', '') } catch {}
      }
      send('click', { target: label || href || el.tagName.toLowerCase(), href })
    }
    addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    addEventListener('pagehide', flush)
    document.addEventListener('click', onClick, true)
    return () => {
      removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      removeEventListener('pagehide', flush)
      document.removeEventListener('click', onClick, true)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
