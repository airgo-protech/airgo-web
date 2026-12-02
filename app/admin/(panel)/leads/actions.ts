'use server'
import { after } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { fromBkkInput, LEAD_STATUSES, toBkkInput } from '@/lib/leads'
import { sendMetaEvent } from '@/lib/conversions'

const fmtDate = (d: Date) => d.toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' })

/** Save the follow-up form of one lead; every change is written to its history. */
export async function updateLead(id: string, form: FormData) {
  const me = await requireAdmin()
  const lead = await prisma.lead.findUnique({ where: { id }, include: { assignedTo: { select: { name: true } } } })
  if (!lead) return
  const status = String(form.get('status') ?? '')
  if (!(status in LEAD_STATUSES)) return
  const assignedToId = String(form.get('assignedToId') ?? '') || null
  const followUpAt = fromBkkInput(String(form.get('followUpAt') ?? ''))
  const valueRaw = parseInt(String(form.get('dealValue') ?? '').replace(/[^\d]/g, ''), 10)
  const dealValue = Number.isFinite(valueRaw) && valueRaw > 0 ? Math.min(valueRaw, 2_000_000_000) : null
  const note = String(form.get('note') ?? '').trim().slice(0, 2000)

  const log: { kind: string; text: string }[] = []
  if (status !== lead.status) log.push({ kind: 'status', text: `สถานะ: ${LEAD_STATUSES[lead.status as keyof typeof LEAD_STATUSES] ?? lead.status} → ${LEAD_STATUSES[status as keyof typeof LEAD_STATUSES]}` })
  let assignee: { name: string } | null = null
  if (assignedToId !== lead.assignedToId) {
    assignee = assignedToId ? await prisma.adminUser.findFirst({ where: { id: assignedToId, active: true }, select: { name: true } }) : null
    if (assignedToId && !assignee) return
    log.push({ kind: 'assign', text: assignee ? `มอบหมายให้ ${assignee.name}` : 'ยกเลิกผู้รับผิดชอบ' })
  }
  if (toBkkInput(followUpAt) !== toBkkInput(lead.followUpAt)) log.push({ kind: 'followup', text: followUpAt ? `นัดติดตาม ${fmtDate(followUpAt)}` : 'ล้างวันนัดติดตาม' })
  if (dealValue !== lead.dealValue) log.push({ kind: 'value', text: dealValue ? `มูลค่าดีล ${dealValue.toLocaleString()} บาท` : 'ล้างมูลค่าดีล' })
  if (note) log.push({ kind: 'note', text: note })
  if (!log.length) return

  const nowWon = status === 'won' && lead.status !== 'won'
  const updated = await prisma.lead.update({
    where: { id },
    data: {
      status, assignedToId, followUpAt, dealValue,
      wonAt: status === 'won' ? lead.wonAt ?? new Date() : null,
      activities: { create: log.map((a) => ({ ...a, userName: me.name })) },
    },
  })
  if (nowWon) after(() => sendMetaEvent(updated, 'Purchase'))
  revalidatePath('/admin/leads')
  revalidatePath('/admin')
}
