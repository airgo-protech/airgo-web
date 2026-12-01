'use client'
import { useEffect, useState } from 'react'

type Staff = { staff: boolean; role?: 'ADMIN' | 'ASSISTANT'; name?: string }

// One request per page load, shared by every StaffOnly on the page. (The session
// cookie is httpOnly, so the browser can't check it itself; /api/me is cheap.)
let pending: Promise<Staff> | null = null
const whoami = () => (pending ??= fetch('/api/me', { credentials: 'same-origin', cache: 'no-store' }).then((r) => r.json()).catch(() => ({ staff: false })))

/** Renders children only for signed-in staff (optionally only these roles). */
export function StaffOnly({ children, roles }: { children: React.ReactNode; roles?: ('ADMIN' | 'ASSISTANT')[] }) {
  const [me, setMe] = useState<Staff | null>(null)
  useEffect(() => { let on = true; whoami().then((m) => on && setMe(m)); return () => { on = false } }, [])
  if (!me?.staff || (roles && !roles.includes(me.role!))) return null
  return <>{children}</>
}
