import type { NextConfig } from 'next'
import { wixRedirects } from './lib/wixRedirects'

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 90],
    remotePatterns: [
      // admin-uploaded photos: Neon Object Storage (public_read `uploads` bucket)…
      { protocol: 'https', hostname: '**.aws.neon.tech', pathname: '/uploads/**' },
      // …and older uploads on Vercel Blob
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
  },
  // photos are resized in the browser first; stay under Vercel's 4.5 MB request cap
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  async redirects() {
    return [
      { source: '/:path*', has: [{ type: 'host', value: 'airgoprotech.com' }], destination: 'https://www.airgoprotech.com/:path*', permanent: true },
      // Thai Wix paths only match in their percent-encoded form.
      ...wixRedirects.map((r) => ({ ...r, source: encodeURI(r.source), permanent: true })),
    ]
  },
}

export default nextConfig
