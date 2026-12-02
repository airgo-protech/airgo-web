import { CHANNEL_LABELS } from './analytics'
export const LEAD_KINDS = { INSTALL: 'พร้อมติดตั้ง', PROJECT: 'งานโครงการ', WHOLESALE: 'ไม่รวมติดตั้ง', SERVICE: 'ล้าง/ซ่อม/MA' } as const
export const LEAD_STATUSES = { new: 'ใหม่', contacted: 'ติดต่อแล้ว', quoted: 'ส่งใบเสนอราคา', won: 'ปิดการขาย', lost: 'ไม่สำเร็จ' } as const
export type LeadStatus = keyof typeof LEAD_STATUSES
export const statusColor: Record<string, string> = {
  new: 'bg-brand text-white', contacted: 'bg-amber-100 text-amber-800', quoted: 'bg-sky-100 text-sky-800',
  won: 'bg-emerald-100 text-emerald-800', lost: 'bg-gray-200 text-gray-700',
}
/** Where the lead came from, in plain words. */
export function leadSource(l: { gclid: string; fbclid: string; utmSource: string; utmMedium: string }) {
  if (l.gclid) return 'Google Ads'
  if (l.fbclid) return 'Facebook/Instagram'
  if (l.utmSource) return [l.utmSource, l.utmMedium].filter(Boolean).join(' / ')
  return 'เข้าเว็บโดยตรง'
}

/** Where the lead came from: the channel of its visit, else its ad parameters. */
export function leadOrigin(l: { channel: string; source: string; gclid: string; fbclid: string; utmSource: string; utmMedium: string }) {
  if (l.channel) return [CHANNEL_LABELS[l.channel] ?? l.channel, l.source].filter(Boolean).join(' · ')
  return leadSource(l)
}

export const OPEN_STATUSES = ['new', 'contacted', 'quoted'] as const

/** Date ↔ <input type="datetime-local"> value, in Bangkok time (UTC+7, no DST). */
export const toBkkInput = (d: Date | null) => (d ? new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 16) : '')
export const fromBkkInput = (v: string) => {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null
  const d = new Date(`${v}:00+07:00`)
  return Number.isFinite(d.getTime()) ? d : null
}
/** Start of tomorrow in Bangkok, as a UTC instant ("due today" = before this). */
export const endOfBkkToday = () => {
  const t = new Date(Date.now() + 7 * 3600_000)
  return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + 1) - 7 * 3600_000)
}
