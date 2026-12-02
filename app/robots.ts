import type { MetadataRoute } from 'next'
import { INDEXABLE, SITE_URL } from '@/lib/site'

// AI answer engines (ChatGPT/OAI-SearchBot, Perplexity, Google-Extended,
// ClaudeBot…) are deliberately allowed: being cited in AI search is a goal.
// On the *.vercel.app test site pages carry <meta robots noindex> instead of a
// robots.txt block: crawlers must be able to read a page to see its noindex, and
// AI assistants (Gemini, ChatGPT…) can still read product data when given a link.
// The sitemap is only advertised once the real domain is live.
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: [{ userAgent: '*', allow: '/', disallow: '/admin' }] }
  return { rules: [{ userAgent: '*', allow: '/', disallow: '/admin' }], sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL }
}
