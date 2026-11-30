'use client'
import { useFormStatus } from 'react-dom'

export const inputCls = 'w-full rounded-lg border border-rule bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
export const labelCls = 'grid gap-1 text-sm font-medium text-heading'

export function SubmitButton({ children, className = '', pendingText = 'กำลังบันทึก…', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { pendingText?: string }) {
  const { pending } = useFormStatus()
  return (
    <button {...rest} disabled={pending || rest.disabled} className={`btn btn-primary !py-2 text-sm disabled:opacity-60 ${className}`}>
      {pending ? pendingText : children}
    </button>
  )
}

export function ConfirmButton({ children, message, className = '' }: { children: React.ReactNode; message: string; className?: string }) {
  const { pending } = useFormStatus()
  return (
    <button disabled={pending} className={`rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 ${className}`}
      onClick={(e) => { if (!confirm(message)) e.preventDefault() }}>
      {children}
    </button>
  )
}
