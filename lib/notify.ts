import 'server-only'
import { SITE_URL } from './site'
import { LEAD_KINDS } from './leads'
import { CHANNEL_LABELS } from './analytics'

// New-lead alerts for the sales team via LINE (Messaging API, push to a group
// or user). Off until both env vars are set; failures are logged and never
// affect the customer's form.
//   LINE_CHANNEL_ACCESS_TOKEN  long-lived channel access token of the LINE OA
//   LINE_NOTIFY_TO             group / user id(s), comma-separated

type LeadForAlert = {
  id: string; kind: keyof typeof LEAD_KINDS; name: string; phone: string; lineId: string; email: string; company: string
  province: string; message: string; productSlug: string; btu: number | null; quantity: number | null; channel: string; source: string; utmCampaign: string
}

export function leadAlertText(l: LeadForAlert) {
  const from = [CHANNEL_LABELS[l.channel] ?? '', l.source, l.utmCampaign].filter(Boolean).join(' · ')
  return [
    `🔔 ลูกค้าใหม่: ${LEAD_KINDS[l.kind]}`,
    `ชื่อ: ${l.name}${l.company ? ` (${l.company})` : ''}`,
    `โทร: ${l.phone}`,
    l.lineId && `LINE: ${l.lineId}`,
    l.email && `อีเมล: ${l.email}`,
    l.province && `จังหวัด: ${l.province}`,
    (l.productSlug || l.btu || l.quantity) && `สนใจ: ${[l.productSlug, l.btu && `${l.btu.toLocaleString()} BTU`, l.quantity && `${l.quantity} เครื่อง`].filter(Boolean).join(' · ')}`,
    l.message && `ข้อความ: ${l.message.slice(0, 500)}`,
    from && `มาจาก: ${from}`,
    `เปิดดู: ${SITE_URL}/admin/leads?q=${encodeURIComponent(l.phone)}`,
  ].filter(Boolean).join('\n')
}

async function line(text: string) {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN
  const to = (process.env.LINE_NOTIFY_TO ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  if (!token || !to.length) return
  await Promise.all(to.map(async (id) => {
    const res = await fetch('https://api.line.me/v2/bot/message/push', {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ to: id, messages: [{ type: 'text', text: text.slice(0, 4900) }] }),
    })
    if (!res.ok) console.error('LINE push failed', res.status, await res.text().catch(() => ''))
  }))
}

/** Send the new-lead alert to LINE. Never throws. */
export async function notifyNewLead(l: LeadForAlert) {
  try {
    await line(leadAlertText(l))
  } catch (e) {
    console.error('Lead alert failed', e)
  }
}
