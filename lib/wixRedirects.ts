// Old Wix URLs (airgoprotech.com) → new pages, so Google rankings and old
// links carry over after the domain is pointed at Vercel.
import { projects } from '../data/projects'

export const wixRedirects: { source: string; destination: string }[] = [
  { source: '/home', destination: '/' },
  { source: '/blog', destination: '/projects' },
  { source: '/blog/categories/:cat*', destination: '/projects' },
  { source: '/เกี่ยวกับเรา', destination: '/about' },
  { source: '/ติดต่อเรา', destination: '/contact' },
  ...projects.filter((p) => p.wixPath).map((p) => ({ source: p.wixPath, destination: `/projects#${p.slug}` })),
  // Articles aren't migrated yet; send them to the portfolio rather than a 404.
  { source: '/post/:slug*', destination: '/projects' },
]
