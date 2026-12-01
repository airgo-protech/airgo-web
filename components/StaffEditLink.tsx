'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { StaffOnly } from './StaffOnly'

/**
 * Admin shortcut shown only to signed-in staff of the given roles. Appends
 * ?return=<this page> so saving in the admin lands back here.
 */
export function StaffEditLink({ to, children, roles = ['ADMIN'], className = '', hash = '' }: {
  to: string; children: React.ReactNode; roles?: ('ADMIN' | 'ASSISTANT')[]; className?: string; hash?: string
}) {
  const pathname = usePathname()
  const ret = encodeURIComponent(pathname + (hash ? `#${hash}` : ''))
  // the query must go before any #fragment in `to` (e.g. /admin/brands#tasaki)
  const [path, frag] = to.split('#')
  const target = `${path}${path.includes('?') ? '&' : '?'}return=${ret}${frag ? `#${frag}` : ''}`
  return (
    <StaffOnly roles={roles}>
      <Link href={target} prefetch={false}
        className={className || 'inline-flex items-center gap-1.5 rounded-full border border-dashed border-brand bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white'}>
        {children}
      </Link>
    </StaffOnly>
  )
}

/** Small pill for the corner of a card. */
export const cardEditCls = 'absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-heading/85 px-2.5 py-1 text-[11px] font-semibold text-page shadow-lg backdrop-blur hover:bg-brand hover:text-white'
