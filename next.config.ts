import type { NextConfig } from 'next'
import { wixRedirects } from './lib/wixRedirects'

const nextConfig: NextConfig = {
  images: {
    // no Vercel image resizing (monthly quota): see lib/imageLoader.ts
    loader: 'custom',
    loaderFile: './lib/imageLoader.ts',
  },
  // photos are resized in the browser first; stay under Vercel's 4.5 MB request cap
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  // ready-made copies used by components/ReadyPicture.tsx: a new picture gets a new name
  async headers() {
    return ['/brand/hero/:file*', '/clients/w256/:file*'].map((source) => ({ source, headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }))
  },
  async redirects() {
    return [
      { source: '/:path*', has: [{ type: 'host', value: 'airgoprotech.com' }], destination: 'https://www.airgoprotech.com/:path*', permanent: true },
      // Solar Hybrid models were dropped from the catalogue (Airgo doesn't sell solar).
      ...['fcme-i-af1-solar-hybrid', 'ffse-i-af2-solar', 'fide-i-af2-solar-hybrid', 'fune-i-af2-solar-hybrid', 'fwce-i-af1m-solar-hybrid']
        .flatMap((slug) => [
          { source: `/products/${slug}`, destination: '/products', permanent: true },
          { source: `/en/products/${slug}`, destination: '/en/products', permanent: true },
        ]),
      // Thai Wix paths only match in their percent-encoded form.
      ...wixRedirects.map((r) => ({ ...r, source: encodeURI(r.source), permanent: true })),
    ]
  },
}

export default nextConfig
