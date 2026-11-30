import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { inputCls, SubmitButton } from '@/components/admin/ui'
import { updateUser } from './actions'
import { NewUserForm, ResetPasswordForm } from './UserForms'

export const metadata = { title: 'ผู้ใช้' }

export default async function UsersPage() {
  const me = await requireAdmin()
  const users = await prisma.adminUser.findMany({ orderBy: [{ role: 'asc' }, { createdAt: 'asc' }] })
  const fmt = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' })
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-heading">ผู้ใช้</h1>
      <p className="text-sm text-muted">ผู้ดูแลระบบทำได้ทุกอย่าง · ผู้ช่วยลงและแก้ผลงานได้อย่างเดียว</p>
      <ul className="mt-6 grid gap-3">
        {users.map((u) => (
          <li key={u.id} className={`grid gap-3 rounded-2xl border border-rule bg-white p-4 ${u.active ? '' : 'opacity-60'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="font-semibold text-heading">{u.name}{u.id === me.id && <span className="text-xs font-normal text-muted"> (คุณ)</span>}</p><p className="text-sm text-muted">{u.email} · เข้าระบบล่าสุด {u.lastLoginAt ? fmt.format(u.lastLoginAt) : '—'}</p></div>
              <form action={updateUser.bind(null, u.id)} className="flex items-center gap-2">
                <select name="role" defaultValue={u.role} className={`${inputCls} !w-36`}><option value="ADMIN">ผู้ดูแลระบบ</option><option value="ASSISTANT">ผู้ช่วย</option></select>
                <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="active" defaultChecked={u.active} disabled={u.id === me.id} className="accent-[var(--brand)]" />{u.id === me.id && <input type="hidden" name="active" value="on" />} ใช้งาน</label>
                <SubmitButton>บันทึก</SubmitButton>
              </form>
            </div>
            <ResetPasswordForm id={u.id} />
          </li>
        ))}
      </ul>
      <div className="mt-6"><NewUserForm /></div>
    </div>
  )
}
