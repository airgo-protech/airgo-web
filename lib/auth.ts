import 'server-only'
import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createHash, randomBytes } from 'node:crypto'
import { prisma } from './db'
import type { AdminRole } from '@/generated/prisma/enums'
export { hashPassword, verifyPassword } from './password'

export const SESSION_COOKIE = 'airgo_admin'
const SESSION_DAYS = 14
const LOCK_WINDOW_MS = 15 * 60 * 1000
const MAX_FAILS_PER_EMAIL = 5
const MAX_FAILS_PER_IP = 20

// ── Passwords (scrypt, see lib/password.ts) ─────────────────────────────────

export const passwordProblem = (pw: string) =>
  pw.length < 10 ? 'รหัสผ่านต้องยาวอย่างน้อย 10 ตัวอักษร' : null

// ── Sessions ────────────────────────────────────────────────────────────────

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000)
  await prisma.adminSession.create({ data: { id: sha256(token), userId, expiresAt } })
  ;(await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  })
}

export async function destroySession() {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (token) await prisma.adminSession.deleteMany({ where: { id: sha256(token) } })
  store.delete(SESSION_COOKIE)
}

/** The signed-in admin for this request, or null. Cached per request. */
export const getAdmin = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  const session = await prisma.adminSession.findUnique({
    where: { id: sha256(token) },
    include: { user: { select: { id: true, email: true, name: true, role: true, active: true } } },
  })
  if (!session || session.expiresAt < new Date() || !session.user.active) return null
  return session.user
})

export type Admin = NonNullable<Awaited<ReturnType<typeof getAdmin>>>

/** Where each role lands after sign-in / when it opens a page it can't use. */
export const homeFor = (role: AdminRole) => (role === 'ADMIN' ? '/admin' : '/admin/projects')

/**
 * Gate for every admin page and server action. Redirects to the login page when
 * signed out, and to the role's home when the role isn't allowed here.
 */
export async function requireAdmin(roles: AdminRole[] = ['ADMIN']) {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  if (!roles.includes(admin.role)) redirect(homeFor(admin.role))
  return admin
}

// ── Brute-force protection ──────────────────────────────────────────────────

export async function clientIp() {
  const h = await headers()
  return (h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? '').trim().slice(0, 64)
}

export async function isLockedOut(email: string, ip: string) {
  const since = new Date(Date.now() - LOCK_WINDOW_MS)
  const [byEmail, byIp] = await Promise.all([
    prisma.adminLoginAttempt.count({ where: { email, createdAt: { gte: since } } }),
    ip ? prisma.adminLoginAttempt.count({ where: { ip, createdAt: { gte: since } } }) : 0,
  ])
  return byEmail >= MAX_FAILS_PER_EMAIL || byIp >= MAX_FAILS_PER_IP
}

export async function recordFailedLogin(email: string, ip: string) {
  await prisma.adminLoginAttempt.create({ data: { email, ip } })
  // keep the table small
  await prisma.adminLoginAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 3600_000) } } })
}

export const clearFailedLogins = (email: string) => prisma.adminLoginAttempt.deleteMany({ where: { email } })
