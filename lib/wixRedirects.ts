// Old Wix URLs (airgoprotech.com) → new pages, so Google rankings and old
// links carry over after the domain is pointed at Vercel.
import { projects } from '../data/projects'
import articles from '../data/articles.json'

export const wixRedirects: { source: string; destination: string }[] = [
  { source: '/home', destination: '/' },
  { source: '/blog', destination: '/projects' },
  { source: '/blog/categories/ผลงานการติดตั้ง', destination: '/projects' },
  { source: '/เกี่ยวกับเรา', destination: '/about' },
  { source: '/ติดต่อเรา', destination: '/contact' },
  ...projects.filter((p) => p.wixPath).map((p) => ({ source: p.wixPath, destination: `/projects#${p.slug}` })),
  ...articles.map((a) => ({ source: `/post/${a.wixSlug}`, destination: `/articles/${encodeURIComponent(a.slug)}` })),
  { source: '/blog/categories/:cat*', destination: '/articles' },
  // anything else from the old blog
  { source: '/post/:slug*', destination: '/articles' },
]
