'use client'
import { useActionState } from 'react'
import { login, type FormState } from '../actions'
import { inputCls, labelCls, SubmitButton } from '@/components/admin/ui'

export function LoginForm() {
  const [state, action] = useActionState<FormState, FormData>(login, {})
  return (
    <form action={action} className="grid gap-4">
      <label className={labelCls}>อีเมล<input name="email" type="email" required autoComplete="username" className={inputCls} /></label>
      <label className={labelCls}>รหัสผ่าน<input name="password" type="password" required autoComplete="current-password" className={inputCls} /></label>
      {state.error && <p role="alert" className="text-sm font-medium text-red-600">{state.error}</p>}
      <SubmitButton className="w-full !py-2.5" pendingText="กำลังเข้าสู่ระบบ…">เข้าสู่ระบบ</SubmitButton>
    </form>
  )
}
