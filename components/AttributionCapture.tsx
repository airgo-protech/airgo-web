'use client'
import { useEffect } from 'react'

// Stores the first ad/UTM landing of the visit so a quote sent pages later
// is still credited to the campaign (Google Ads gclid, Meta fbclid, UTMs).
export const ATTR_KEY = 'airgo-attr'
const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'fbclid'] as const

export function AttributionCapture() {
  useEffect(() => {
    try {
      const q = new URLSearchParams(location.search)
      // Keep the first landing of the visit, unless this URL is itself an ad /
      // campaign click — then the newest click wins (last-click attribution).
      const isCampaign = KEYS.some((k) => q.get(k))
      if (sessionStorage.getItem(ATTR_KEY) && !isCampaign) return
      const attr: Record<string, string> = { landingPage: location.pathname }
      for (const k of KEYS) if (q.get(k)) attr[k] = q.get(k)!
      if (!attr.utm_source && document.referrer && !document.referrer.startsWith(location.origin)) attr.utm_source = new URL(document.referrer).hostname
      sessionStorage.setItem(ATTR_KEY, JSON.stringify(attr))
    } catch {}
  }, [])
  return null
}

export function readAttribution(): Record<string, string> {
  try { return JSON.parse(sessionStorage.getItem(ATTR_KEY) ?? '{}') } catch { return {} }
}
