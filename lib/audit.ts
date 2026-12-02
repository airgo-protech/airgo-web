import 'server-only'
import { prisma } from './db'

export const AUDIT_ENTITIES = {
  product: 'สินค้า', brand: 'แบรนด์', project: 'ผลงาน', article: 'บทความ', user: 'ผู้ใช้', account: 'บัญชี',
} as const
export const AUDIT_ACTIONS = { create: 'เพิ่ม', update: 'แก้ไข', delete: 'ลบ', login: 'เข้าสู่ระบบ', password: 'เปลี่ยนรหัสผ่าน' } as const

type Who = { id: string; name: string }

/** Record a back-office change. Never throws: a failed log must not undo the save. */
export async function audit(who: Who, action: keyof typeof AUDIT_ACTIONS, entity: keyof typeof AUDIT_ENTITIES, entityId: string | number, label = '') {
  try {
    await prisma.auditLog.create({ data: { userId: who.id, userName: who.name, action, entity, entityId: String(entityId), label: label.slice(0, 200) } })
  } catch (e) {
    console.error('audit log failed', e)
  }
}
