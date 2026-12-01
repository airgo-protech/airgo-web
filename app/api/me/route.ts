import { getAdmin } from '@/lib/auth'

// Who is signed in (if anyone) — lets static public pages reveal staff-only
// edit buttons client-side without becoming dynamic. Never cached.
export const dynamic = 'force-dynamic'

export async function GET() {
  const admin = await getAdmin()
  const headers = { 'cache-control': 'private, no-store' }
  if (!admin) return Response.json({ staff: false }, { headers })
  return Response.json({ staff: true, role: admin.role, name: admin.name }, { headers })
}
