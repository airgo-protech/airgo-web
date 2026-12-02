import { prisma } from '@/lib/db'

// Offline conversions for Google Ads: won deals that came from a Google ad
// click (gclid), as the CSV Google's "scheduled uploads" fetch over HTTPS.
// Google Ads → Goals → Uploads → Schedules → source "HTTPS", URL
// https://www.airgoprotech.com/api/conversions/google-ads, with the username /
// password below. Create a conversion action of type "Import → CRM / clicks"
// whose name matches GOOGLE_ADS_CONVERSION_NAME.
//   GOOGLE_ADS_FEED_USER, GOOGLE_ADS_FEED_PASSWORD, GOOGLE_ADS_CONVERSION_NAME (default "Won deal")
export const dynamic = 'force-dynamic'

const two = (n: number) => String(n).padStart(2, '0')
/** yyyy-MM-dd HH:mm:ss in Bangkok time (the file declares TimeZone=Asia/Bangkok). */
const bkk = (d: Date) => {
  const t = new Date(d.getTime() + 7 * 3600_000)
  return `${t.getUTCFullYear()}-${two(t.getUTCMonth() + 1)}-${two(t.getUTCDate())} ${two(t.getUTCHours())}:${two(t.getUTCMinutes())}:${two(t.getUTCSeconds())}`
}
const csv = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

export async function GET(req: Request) {
  const user = process.env.GOOGLE_ADS_FEED_USER, pass = process.env.GOOGLE_ADS_FEED_PASSWORD
  const expected = user && pass ? `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}` : null
  if (!expected || req.headers.get('authorization') !== expected) {
    return new Response('Unauthorized', { status: 401, headers: { 'www-authenticate': 'Basic realm="conversions"' } })
  }
  const name = process.env.GOOGLE_ADS_CONVERSION_NAME || 'Won deal'
  // Google only accepts clicks from the last 90 days
  const leads = await prisma.lead.findMany({
    where: { status: 'won', gclid: { not: '' }, wonAt: { not: null }, createdAt: { gte: new Date(Date.now() - 90 * 86400_000) } },
    orderBy: { wonAt: 'asc' },
    select: { gclid: true, wonAt: true, dealValue: true },
  })
  const rows = [
    'Parameters:TimeZone=Asia/Bangkok',
    'Google Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency',
    ...leads.map((l) => [l.gclid, name, bkk(l.wonAt!), l.dealValue ? String(l.dealValue) : '', 'THB'].map(csv).join(',')),
  ]
  return new Response(rows.join('\n') + '\n', { headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store' } })
}
