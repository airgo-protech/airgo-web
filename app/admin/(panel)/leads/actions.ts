'use server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { LEAD_STATUSES } from '@/lib/leads'

export async function updateLead(id: string, form: FormData) {
  await requireAdmin()
  const status = String(form.get('status') ?? '')
  const note = String(form.get('note') ?? '').slice(0, 2000)
  if (!(status in LEAD_STATUSES)) return
  await prisma.lead.update({ where: { id }, data: { status, note } })
  revalidatePath('/admin/leads')
  revalidatePath('/admin')
}
