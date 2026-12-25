import { createHash } from 'node:crypto'
import { prisma } from './db'

// Session lookup without next/headers, so proxy.ts can use it as well as lib/auth.ts.
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')

/** The active user a session cookie belongs to, or null when it is unknown or expired. */
export async function sessionUser(token: string | undefined) {
  if (!token) return null
  const session = await prisma.adminSession.findUnique({
    where: { id: sha256(token) },
    include: { user: { select: { id: true, email: true, name: true, role: true, active: true } } },
  })
  if (!session || session.expiresAt < new Date() || !session.user.active) return null
  return session.user
}
