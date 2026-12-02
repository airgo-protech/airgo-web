'use server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { hashPassword, passwordProblem, requireAdmin } from '@/lib/auth'
import { audit } from '@/lib/audit'
import type { AdminRole } from '@/generated/prisma/enums'

export type UserState = { error?: string; ok?: string }
const ROLES: AdminRole[] = ['ADMIN', 'ASSISTANT']

export async function createUser(_: UserState, f: FormData): Promise<UserState> {
  const me = await requireAdmin()
  const email = String(f.get('email') ?? '').trim().toLowerCase().slice(0, 200)
  const name = String(f.get('name') ?? '').trim().slice(0, 100)
  const password = String(f.get('password') ?? '')
  const role = String(f.get('role')) as AdminRole
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'อีเมลไม่ถูกต้อง' }
  if (!name) return { error: 'กรุณากรอกชื่อ' }
  if (!ROLES.includes(role)) return { error: 'กรุณาเลือกสิทธิ์' }
  const bad = passwordProblem(password); if (bad) return { error: bad }
  if (await prisma.adminUser.findUnique({ where: { email } })) return { error: 'อีเมลนี้มีบัญชีอยู่แล้ว' }
  const created = await prisma.adminUser.create({ data: { email, name, role, passwordHash: await hashPassword(password) } })
  await audit(me, 'create', 'user', created.id, `${name} <${email}> · ${role}`)
  revalidatePath('/admin/users')
  return { ok: `เพิ่ม ${name} แล้ว แจ้งอีเมลและรหัสผ่านให้ผู้ใช้ และให้เปลี่ยนรหัสผ่านหลังเข้าระบบครั้งแรก` }
}

async function adminsLeftWithout(id: string) {
  return prisma.adminUser.count({ where: { role: 'ADMIN', active: true, NOT: { id } } })
}

export async function updateUser(id: string, f: FormData) {
  const me = await requireAdmin()
  const role = String(f.get('role')) as AdminRole
  const active = f.get('active') === 'on'
  if (!ROLES.includes(role)) return
  // never lock everyone out: the last active ADMIN can't be demoted or disabled
  if ((role !== 'ADMIN' || !active) && (await adminsLeftWithout(id)) === 0) return
  if (id === me.id && !active) return
  const [user] = await prisma.$transaction([
    prisma.adminUser.update({ where: { id }, data: { role, active } }),
    ...(active ? [] : [prisma.adminSession.deleteMany({ where: { userId: id } })]),
  ])
  await audit(me, 'update', 'user', id, `${user.name} · ${role}${active ? '' : ' · ปิดบัญชี'}`)
  revalidatePath('/admin/users')
}

export async function resetPassword(id: string, _: UserState, f: FormData): Promise<UserState> {
  const me = await requireAdmin()
  const password = String(f.get('password') ?? '')
  const bad = passwordProblem(password); if (bad) return { error: bad }
  const [user] = await prisma.$transaction([
    prisma.adminUser.update({ where: { id }, data: { passwordHash: await hashPassword(password) } }),
    prisma.adminSession.deleteMany({ where: { userId: id } }), // sign out everywhere
  ])
  await audit(me, 'password', 'user', id, user.name)
  return { ok: 'ตั้งรหัสผ่านใหม่แล้ว' }
}
