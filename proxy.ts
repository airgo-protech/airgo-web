import { NextResponse, type NextRequest } from 'next/server'

const SESSION_COOKIE = 'airgo_admin' // keep in sync with lib/auth.ts

// Thai is served at the root (/products) without a prefix; internally every
// page lives under app/[lang], so root URLs are rewritten to /th/...
// English keeps its visible /en prefix. /th/... is redirected to the root so
// each page has exactly one public URL. /admin is its own app (not localized).
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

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

  if (pathname === '/en' || pathname.startsWith('/en/')) return NextResponse.next()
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
  // Skip Next internals, API routes and any file with an extension
  // (images, fonts, sitemap.xml, robots.txt, llms.txt).
  matcher: ['/((?!_next|api|.*\\..*).*)'],
}
