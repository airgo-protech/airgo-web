import { prisma } from '@/lib/db'
import { getAdmin } from '@/lib/auth'
import { endOfBkkToday, LEAD_KINDS, LEAD_STATUSES, leadOrigin, OPEN_STATUSES } from '@/lib/leads'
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
  const kind = sp.get('kind'), status = sp.get('status'), owner = sp.get('owner'), q = sp.get('q')
  const where: Prisma.LeadWhereInput = {
    ...(kind && kind in LEAD_KINDS && { kind: kind as keyof typeof LEAD_KINDS }),
    ...(status && status in LEAD_STATUSES && { status }),
    ...(owner === 'me' ? { assignedToId: admin.id } : owner === 'none' ? { assignedToId: null } : owner ? { assignedToId: owner } : {}),
    ...(sp.get('due') === '1' && { followUpAt: { lt: endOfBkkToday() }, status: { in: [...OPEN_STATUSES] } }),
    ...(q && { OR: ['name', 'phone', 'company', 'lineId', 'email', 'message', 'note'].map((f) => ({ [f]: { contains: q, mode: 'insensitive' } })) }),
  }
  const leads = await prisma.lead.findMany({
    where, orderBy: { createdAt: 'desc' },
    include: { assignedTo: { select: { name: true } }, activities: { where: { kind: 'note' }, orderBy: { createdAt: 'asc' } } },
  })
  const date = (d: Date | null) => (d ? d.toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' }) : '')
  const head = ['วันที่', 'ประเภท', 'สถานะ', 'ผู้รับผิดชอบ', 'นัดติดตาม', 'มูลค่าดีล', 'วันที่ปิดการขาย', 'ชื่อ', 'เบอร์โทร', 'LINE', 'อีเมล', 'บริษัท', 'จังหวัด', 'รุ่น', 'BTU', 'จำนวน', 'รายละเอียด', 'บันทึก', 'ที่มา', 'แคมเปญ', 'gclid', 'fbclid', 'หน้าแรกที่เข้า']
  const rows = leads.map((l) => [
    date(l.createdAt), LEAD_KINDS[l.kind], LEAD_STATUSES[l.status as keyof typeof LEAD_STATUSES] ?? l.status,
    l.assignedTo?.name ?? '', date(l.followUpAt), l.dealValue, date(l.wonAt),
    l.name, l.phone, l.lineId, l.email, l.company, l.province, l.productSlug, l.btu, l.quantity, l.message, l.activities.map((a) => a.text).join(' | '),
    leadOrigin(l), l.utmCampaign, l.gclid, l.fbclid, l.landingPage,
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
