'use client'
import { useActionState } from 'react'
import { createUser, resetPassword, type UserState } from './actions'
import { inputCls, labelCls, SubmitButton } from '@/components/admin/ui'

export function NewUserForm() {
  const [state, action] = useActionState<UserState, FormData>(createUser, {})
  return (
    <form action={action} className="grid gap-3 rounded-2xl border border-rule bg-white p-5 sm:grid-cols-2">
      <h2 className="font-semibold text-heading sm:col-span-2">เพิ่มผู้ใช้</h2>
      <label className={labelCls}>ชื่อ<input name="name" required className={inputCls} /></label>
      <label className={labelCls}>อีเมล<input name="email" type="email" required className={inputCls} /></label>
      <label className={labelCls}>รหัสผ่านเริ่มต้น (10 ตัวขึ้นไป)<input name="password" type="text" required minLength={10} autoComplete="new-password" className={inputCls} /></label>
      <label className={labelCls}>สิทธิ์
        <select name="role" defaultValue="ASSISTANT" className={inputCls}>
          <option value="ASSISTANT">ผู้ช่วย — ลงผลงานได้อย่างเดียว</option>
          <option value="ADMIN">ผู้ดูแลระบบ — ทำได้ทุกอย่าง</option>
        </select>
      </label>
      {state.error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-700 sm:col-span-2">{state.ok}</p>}
      <div className="sm:col-span-2"><SubmitButton>เพิ่มผู้ใช้</SubmitButton></div>
    </form>
  )
}

export function ResetPasswordForm({ id }: { id: string }) {
  const [state, action] = useActionState<UserState, FormData>(resetPassword.bind(null, id), {})
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input name="password" type="text" minLength={10} required placeholder="รหัสผ่านใหม่" autoComplete="new-password" className={`${inputCls} !w-44`} />
      <SubmitButton className="!bg-ink">ตั้งรหัสใหม่</SubmitButton>
      {state.error && <span className="text-xs text-red-600">{state.error}</span>}
      {state.ok && <span className="text-xs text-emerald-700">{state.ok}</span>}
    </form>
  )
}
