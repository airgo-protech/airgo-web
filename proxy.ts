import { NextResponse, type NextRequest } from 'next/server'

// Thai is served at the root (/products) without a prefix; internally every
// page lives under app/[lang], so root URLs are rewritten to /th/...
// English keeps its visible /en prefix. /th/... is redirected to the root so
// each page has exactly one public URL.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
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
