import { prisma } from '@/lib/db'
import { getAdmin } from '@/lib/auth'
import { LEAD_KINDS, LEAD_STATUSES, leadSource } from '@/lib/leads'
import type { Prisma } from '@/generated/prisma/client'

// CSV for Excel: UTF-8 BOM so Thai displays correctly; cells starting with
// = + - @ are prefixed with ' to prevent formula injection.
const cell = (v: unknown) => {
  let s = v == null ? '' : String(v)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

export async function GET(req: Request) {
  const admin = await getAdmin()
  if (!admin || admin.role !== 'ADMIN') return new Response('Forbidden', { status: 403 })
  const sp = new URL(req.url).searchParams
  const kind = sp.get('kind'), status = sp.get('status')
  const where: Prisma.LeadWhereInput = {
    ...(kind && kind in LEAD_KINDS && { kind: kind as keyof typeof LEAD_KINDS }),
    ...(status && status in LEAD_STATUSES && { status }),
  }
  const leads = await prisma.lead.findMany({ where, orderBy: { createdAt: 'desc' } })
  const head = ['วันที่', 'ประเภท', 'สถานะ', 'ชื่อ', 'เบอร์โทร', 'LINE', 'อีเมล', 'บริษัท', 'จังหวัด', 'รุ่น', 'BTU', 'จำนวน', 'รายละเอียด', 'บันทึก', 'ที่มา', 'แคมเปญ', 'gclid', 'fbclid', 'หน้าแรกที่เข้า']
  const rows = leads.map((l) => [
    l.createdAt.toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }), LEAD_KINDS[l.kind], LEAD_STATUSES[l.status as keyof typeof LEAD_STATUSES] ?? l.status,
    l.name, l.phone, l.lineId, l.email, l.company, l.province, l.productSlug, l.btu, l.quantity, l.message, l.note,
    leadSource(l), l.utmCampaign, l.gclid, l.fbclid, l.landingPage,
  ])
  const csv = '﻿' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')
  return new Response(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="airgo-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  })
}
