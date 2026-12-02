import 'server-only'
import { createHash } from 'node:crypto'

// Report sales outcomes back to the ad platforms so their bidding learns which
// clicks become customers, not just form fills.
//
// Meta (Facebook / Instagram) Conversions API — sent from the server:
//   META_PIXEL_ID, META_CAPI_TOKEN (Events Manager → Settings → Conversions API)
//   META_TEST_EVENT_CODE (optional, while testing in Events Manager)
// Google Ads — pulled by Google: a scheduled offline-conversion upload reads
// the CSV at /api/conversions/google-ads (see that route).

const sha = (v: string) => createHash('sha256').update(v).digest('hex')

/** Thai phone → E.164 digits without '+', e.g. 081-234-5678 → 66812345678. */
export function normalizePhone(phone: string) {
  const d = phone.replace(/\D/g, '')
  if (d.startsWith('66')) return d
  if (d.startsWith('0')) return `66${d.slice(1)}`
  return d
}

type LeadForMeta = { id: string; createdAt: Date; phone: string; email: string; fbclid: string; dealValue: number | null; wonAt: Date | null }

/**
 * Send one CRM event for a lead. 'Lead' when the form arrives, 'Purchase' when
 * the deal is won. event_id makes repeats (e.g. status toggled back and forth)
 * count once. No-op when Meta isn't configured. Never throws.
 */
export async function sendMetaEvent(lead: LeadForMeta, event: 'Lead' | 'Purchase') {
  const pixel = process.env.META_PIXEL_ID, token = process.env.META_CAPI_TOKEN
  if (!pixel || !token) return
  const at = event === 'Purchase' ? lead.wonAt ?? new Date() : lead.createdAt
  const user_data: Record<string, unknown> = { ph: [sha(normalizePhone(lead.phone))] }
  if (lead.email) user_data.em = [sha(lead.email.trim().toLowerCase())]
  if (lead.fbclid) user_data.fbc = `fb.1.${lead.createdAt.getTime()}.${lead.fbclid}`
  const data = [{
    event_name: event,
    event_time: Math.floor(at.getTime() / 1000),
    event_id: `${event.toLowerCase()}-${lead.id}`,
    action_source: 'system_generated',
    user_data,
    custom_data: { currency: 'THB', ...(event === 'Purchase' && lead.dealValue ? { value: lead.dealValue } : {}), lead_event_source: 'Airgo admin' },
  }]
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ data, ...(process.env.META_TEST_EVENT_CODE && { test_event_code: process.env.META_TEST_EVENT_CODE }) }),
    })
    if (!res.ok) console.error('Meta CAPI failed', res.status, await res.text().catch(() => ''))
  } catch (e) {
    console.error('Meta CAPI failed', e)
  }
}
