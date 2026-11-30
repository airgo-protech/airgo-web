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
