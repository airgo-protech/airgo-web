import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { Logo } from '@/components/Logo'
import { logout } from '../actions'
import { AdminNav } from './AdminNav'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin(['ADMIN', 'ASSISTANT'])
  const items = admin.role === 'ADMIN'
    ? [
        { href: '/admin', label: 'ภาพรวม' },
        { href: '/admin/leads', label: 'ลูกค้า (Leads)' },
        { href: '/admin/prices', label: 'ราคา' },
        { href: '/admin/analytics', label: 'สถิติเว็บ' },
        { href: '/admin/users', label: 'ผู้ใช้' },
        { href: '/admin/audit', label: 'ประวัติการแก้ไข' },
      ]
    : [{ href: '/projects', label: 'ผลงาน (แก้บนหน้าเว็บ)' }] // assistants edit projects from the public page
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[230px_1fr]">
      <aside className="border-b border-rule bg-white md:sticky md:top-0 md:h-dvh md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-3 p-4 md:block">
          <Link href={items[0].href}><Logo className="h-9 w-auto" /></Link>
          <Link href="/" className="text-xs text-muted hover:text-brand md:mt-2 md:block">← กลับไปหน้าเว็บ</Link>
        </div>
        <AdminNav items={items} />
        <div className="hidden border-t border-rule p-4 text-sm md:absolute md:inset-x-0 md:bottom-0 md:block">
          <p className="font-semibold text-heading">{admin.name}</p>
          <p className="text-xs text-muted">{admin.role === 'ADMIN' ? 'ผู้ดูแลระบบ' : 'ผู้ช่วย (ลงผลงาน)'}</p>
          <div className="mt-3 flex gap-3 text-xs">
            <Link href="/admin/account" className="text-muted hover:text-brand">เปลี่ยนรหัสผ่าน</Link>
            <form action={logout}><button className="text-muted hover:text-brand">ออกจากระบบ</button></form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 p-4 md:p-8">
        {children}
        <div className="mt-10 flex gap-4 border-t border-rule pt-4 text-sm md:hidden">
          <Link href="/admin/account" className="text-muted">เปลี่ยนรหัสผ่าน</Link>
          <form action={logout}><button className="text-muted">ออกจากระบบ ({admin.name})</button></form>
        </div>
      </main>
    </div>
  )
}
