import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server'
import { detectBot, type BotInfo } from '@/lib/analytics'
import { CATALOG_OPEN, isCatalogPath } from '@/lib/catalogOpen'
import { neutralPath } from '@/lib/i18n'

const SESSION_COOKIE = 'airgo_admin' // keep in sync with lib/auth.ts

// Thai is served at the root (/products) without a prefix; internally every
// page lives under app/[lang], so root URLs are rewritten to /th/...
// English keeps its visible /en prefix. /th/... is redirected to the root so
// each page has exactly one public URL. /admin is its own app (not localized).
// AI / search crawler visits are logged here (they don't run the page's
// analytics script). The DB write runs after the response via waitUntil, and
// the DB client is only loaded when a known bot shows up.
async function logBot(info: BotInfo, request: NextRequest) {
  try {
    const { prisma } = await import('@/lib/db')
    await prisma.botHit.create({ data: { ...info, path: request.nextUrl.pathname.slice(0, 300), country: (request.headers.get('x-vercel-ip-country') ?? '').slice(0, 2) } })
  } catch {}
}

// While the catalogue is switched off only signed-in admins may open it. Checked against
// the database (a made-up or expired cookie isn't enough); any failure counts as signed out.
async function isAdmin(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (!token) return false
  try {
    const { sessionUser } = await import('@/lib/session')
    return (await sessionUser(token))?.role === 'ADMIN'
  } catch {
    return false
  }
}

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl
  const bot = detectBot(request.headers.get('user-agent'))
  if (bot) event.waitUntil(logBot(bot, request))
  // crawler-facing files: matched only so bot visits to them are logged
  if (pathname === '/robots.txt' || pathname === '/llms.txt' || pathname === '/sitemap.xml') return NextResponse.next()

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    // Optimistic check only (no DB here); every admin page and action verifies
    // the session itself via requireAdmin().
    if (pathname !== '/admin/login' && !request.cookies.has(SESSION_COOKIE)) {
      const url = request.nextUrl.clone()
      url.pathname = '/admin/login'
      url.search = ''
      return NextResponse.redirect(url)
    }
    const res = NextResponse.next()
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return res
  }

  // Catalogue switched off: visitors get the "being updated" page at the same address.
  // Signed-in admins still see the real pages.
  // Not for /th/..., which is redirected below and comes back without the prefix.
  const english = pathname === '/en' || pathname.startsWith('/en/')
  if (!CATALOG_OPEN && !/^\/th(\/|$)/.test(pathname) && isCatalogPath(neutralPath(pathname)) && !(await isAdmin(request))) {
    const url = request.nextUrl.clone()
    url.pathname = `/${english ? 'en' : 'th'}/catalog-update`
    return NextResponse.rewrite(url)
  }

  if (english) return NextResponse.next()
  if (pathname === '/th' || pathname.startsWith('/th/')) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(3) || '/'
    return NextResponse.redirect(url, 308)
  }
  const url = request.nextUrl.clone()
  url.pathname = `/th${pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  // Skip Next internals, API routes and files with an extension (images,
  // fonts), except the crawler files, whose bot visits are logged.
  matcher: ['/((?!_next|api|.*\\..*).*)', '/robots.txt', '/llms.txt', '/sitemap.xml'],
}
