'use server'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { audit } from '@/lib/audit'
import { clearFailedLogins, clientIp, createSession, destroySession, homeFor, isLockedOut, recordFailedLogin, verifyPassword } from '@/lib/auth'

export type FormState = { error?: string; ok?: string }

const GENERIC = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get('email') ?? '').trim().toLowerCase().slice(0, 200)
  const password = String(form.get('password') ?? '').slice(0, 200)
  if (!email || !password) return { error: GENERIC }
  const ip = await clientIp()
  if (await isLockedOut(email, ip)) return { error: 'ลองผิดหลายครั้งเกินไป กรุณารอ 15 นาทีแล้วลองใหม่' }

  const user = await prisma.adminUser.findUnique({ where: { email } })
  // verify even when the user doesn't exist so timing doesn't reveal which emails are real
  const ok = await verifyPassword(password, user?.passwordHash ?? 'scrypt$AAAAAAAAAAAAAAAAAAAAAA==$' + 'A'.repeat(86) + '==')
  if (!user || !user.active || !ok) {
    await recordFailedLogin(email, ip)
    return { error: GENERIC }
  }
  await clearFailedLogins(email)
  await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } })
  await createSession(user.id)
  await audit(user, 'login', 'account', user.id, ip)
  redirect(homeFor(user.role))
}

export async function logout() {
  await destroySession()
  redirect('/admin/login')
}
