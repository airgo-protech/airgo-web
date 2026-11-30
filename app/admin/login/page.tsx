import { redirect } from 'next/navigation'
import { Logo } from '@/components/Logo'
import { getAdmin, homeFor } from '@/lib/auth'
import { LoginForm } from './LoginForm'

export const metadata = { title: 'เข้าสู่ระบบ' }

export default async function LoginPage() {
  const admin = await getAdmin()
  if (admin) redirect(homeFor(admin.role))
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-rule bg-white p-8 shadow-sm">
        <Logo className="mx-auto h-14 w-auto" />
        <h1 className="mt-6 text-center text-xl font-bold text-heading">ระบบหลังบ้าน</h1>
        <p className="mb-6 text-center text-sm text-muted">Airgo Pro-Tech Admin</p>
        <LoginForm />
      </div>
    </main>
  )
}
