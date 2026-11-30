'use client'
import { useActionState } from 'react'
import { changeOwnPassword, type AccountState } from './actions'
import { inputCls, labelCls, SubmitButton } from '@/components/admin/ui'

export default function AccountPage() {
  const [state, action] = useActionState<AccountState, FormData>(changeOwnPassword, {})
  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-bold text-heading">เปลี่ยนรหัสผ่าน</h1>
      <form action={action} className="mt-6 grid gap-4 rounded-2xl border border-rule bg-white p-5">
        <label className={labelCls}>รหัสผ่านปัจจุบัน<input name="current" type="password" required autoComplete="current-password" className={inputCls} /></label>
        <label className={labelCls}>รหัสผ่านใหม่ (10 ตัวขึ้นไป)<input name="next" type="password" required minLength={10} autoComplete="new-password" className={inputCls} /></label>
        <label className={labelCls}>ยืนยันรหัสผ่านใหม่<input name="confirm" type="password" required minLength={10} autoComplete="new-password" className={inputCls} /></label>
        {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
        {state.ok && <p className="text-sm text-emerald-700">{state.ok}</p>}
        <SubmitButton>เปลี่ยนรหัสผ่าน</SubmitButton>
      </form>
    </div>
  )
}
