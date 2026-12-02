'use server'
import { prisma } from '@/lib/db'
import { audit } from '@/lib/audit'
import { hashPassword, passwordProblem, requireAdmin, verifyPassword } from '@/lib/auth'

export type AccountState = { error?: string; ok?: string }

export async function changeOwnPassword(_: AccountState, f: FormData): Promise<AccountState> {
  const me = await requireAdmin(['ADMIN', 'ASSISTANT'])
  const current = String(f.get('current') ?? ''), next = String(f.get('next') ?? ''), confirm = String(f.get('confirm') ?? '')
  const user = await prisma.adminUser.findUniqueOrThrow({ where: { id: me.id } })
  if (!(await verifyPassword(current, user.passwordHash))) return { error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' }
  const bad = passwordProblem(next); if (bad) return { error: bad }
  if (next !== confirm) return { error: 'รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน' }
  await prisma.adminUser.update({ where: { id: me.id }, data: { passwordHash: await hashPassword(next) } })
  await audit(me, 'password', 'account', me.id, me.name)
  return { ok: 'เปลี่ยนรหัสผ่านแล้ว' }
}
