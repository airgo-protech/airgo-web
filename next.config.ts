import type { NextConfig } from 'next'
import { wixRedirects } from './lib/wixRedirects'

const nextConfig: NextConfig = {
  images: { qualities: [75, 90] },
  async redirects() {
    return [
      { source: '/:path*', has: [{ type: 'host', value: 'airgoprotech.com' }], destination: 'https://www.airgoprotech.com/:path*', permanent: true },
      // Thai Wix paths only match in their percent-encoded form.
      ...wixRedirects.map((r) => ({ ...r, source: encodeURI(r.source), permanent: true })),
    ]
  },
}

export default nextConfig
