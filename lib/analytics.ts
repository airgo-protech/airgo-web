// Shared, dependency-free analytics helpers (used by proxy.ts, the /api/t
// collector, the lead action and the admin dashboard).

// ── Known crawlers ────────────────────────────────────────────────────────────
// purpose: training = collects pages to train models; search = builds an AI /
// search index that answers cite; user = fetched live because a person asked
// the AI about this page right now (the strongest signal of AI-search demand).
export type BotInfo = { bot: string; company: string; purpose: 'training' | 'search' | 'user' }

const BOTS: [RegExp, BotInfo][] = [
  [/ChatGPT-User/i, { bot: 'ChatGPT-User', company: 'OpenAI', purpose: 'user' }],
  [/OAI-SearchBot/i, { bot: 'OAI-SearchBot', company: 'OpenAI', purpose: 'search' }],
  [/GPTBot/i, { bot: 'GPTBot', company: 'OpenAI', purpose: 'training' }],
  [/Claude-User/i, { bot: 'Claude-User', company: 'Anthropic', purpose: 'user' }],
  [/Claude-SearchBot/i, { bot: 'Claude-SearchBot', company: 'Anthropic', purpose: 'search' }],
  [/ClaudeBot|anthropic-ai/i, { bot: 'ClaudeBot', company: 'Anthropic', purpose: 'training' }],
  [/Perplexity-User/i, { bot: 'Perplexity-User', company: 'Perplexity', purpose: 'user' }],
  [/PerplexityBot/i, { bot: 'PerplexityBot', company: 'Perplexity', purpose: 'search' }],
  [/Google-Extended|Google-CloudVertexBot|GoogleOther/i, { bot: 'Google AI', company: 'Google', purpose: 'training' }],
  [/Googlebot/i, { bot: 'Googlebot', company: 'Google', purpose: 'search' }],
  [/bingbot/i, { bot: 'Bingbot', company: 'Microsoft', purpose: 'search' }],
  [/Applebot-Extended/i, { bot: 'Applebot-Extended', company: 'Apple', purpose: 'training' }],
  [/Applebot/i, { bot: 'Applebot', company: 'Apple', purpose: 'search' }],
  [/meta-externalfetcher/i, { bot: 'Meta-ExternalFetcher', company: 'Meta', purpose: 'user' }],
  [/meta-externalagent|FacebookBot/i, { bot: 'Meta-ExternalAgent', company: 'Meta', purpose: 'training' }],
  [/Bytespider/i, { bot: 'Bytespider', company: 'ByteDance', purpose: 'training' }],
  [/MistralAI-User/i, { bot: 'MistralAI-User', company: 'Mistral', purpose: 'user' }],
  [/DuckAssistBot/i, { bot: 'DuckAssistBot', company: 'DuckDuckGo', purpose: 'user' }],
  [/Amazonbot/i, { bot: 'Amazonbot', company: 'Amazon', purpose: 'training' }],
  [/CCBot/i, { bot: 'CCBot', company: 'Common Crawl', purpose: 'training' }],
  [/cohere-ai|cohere-training/i, { bot: 'cohere-ai', company: 'Cohere', purpose: 'training' }],
  [/YouBot/i, { bot: 'YouBot', company: 'You.com', purpose: 'search' }],
]

export function detectBot(ua: string | null): BotInfo | null {
  if (!ua) return null
  for (const [re, info] of BOTS) if (re.test(ua)) return info
  return null
}

/** Any automated client (for dropping non-human beacons). */
export const looksAutomated = (ua: string | null) => !ua || /bot|crawl|spider|slurp|headless|preview|fetch|python|curl|wget|lighthouse|httpclient/i.test(ua)

// ── Where a session came from ─────────────────────────────────────────────────
export type Attribution = { ref?: string; utm_source?: string; utm_medium?: string; utm_campaign?: string; fbclid?: string; gclid?: string; landing?: string }

const AI_HOSTS: [RegExp, string][] = [
  [/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$|^chatgpt$/, 'chatgpt'],
  [/(^|\.)perplexity\.ai$|^perplexity$/, 'perplexity'],
  [/^gemini\.google\.com$|^bard\.google\.com$|^gemini$/, 'gemini'],
  [/^copilot\.microsoft\.com$|^copilot$/, 'copilot'],
  [/(^|\.)claude\.ai$|^claude$/, 'claude'],
  [/(^|\.)deepseek\.com$/, 'deepseek'],
  [/(^|\.)grok\.com$|(^|\.)x\.ai$/, 'grok'],
  [/(^|\.)meta\.ai$/, 'meta-ai'],
  [/(^|\.)you\.com$|(^|\.)phind\.com$|(^|\.)poe\.com$|(^|\.)chat\.mistral\.ai$/, 'other-ai'],
]
const SEARCH_HOSTS: [RegExp, string][] = [
  [/(^|\.)google\.[a-z.]+$/, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)yahoo\.[a-z.]+$/, 'yahoo'],
  [/(^|\.)duckduckgo\.com$/, 'duckduckgo'], [/(^|\.)yandex\.[a-z.]+$/, 'yandex'], [/(^|\.)baidu\.com$/, 'baidu'], [/(^|\.)naver\.com$/, 'naver'],
]
const SOCIAL_HOSTS: [RegExp, string][] = [
  [/(^|\.)facebook\.com$|(^|\.)fb\.com$|^fb\.me$|(^|\.)messenger\.com$/, 'facebook'], [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)line\.me$|(^|\.)line\.naver\.jp$/, 'line'], [/(^|\.)tiktok\.com$/, 'tiktok'], [/(^|\.)youtube\.com$|^youtu\.be$/, 'youtube'],
  [/^t\.co$|(^|\.)x\.com$|(^|\.)twitter\.com$/, 'x'], [/(^|\.)linkedin\.com$|^lnkd\.in$/, 'linkedin'], [/(^|\.)pantip\.com$/, 'pantip'],
]
const PAID_MEDIUM = /^(cpc|ppc|paid|paid[_-]?social|paidsocial|ads?|display|cpm|sponsored|retargeting)$/i

const match = (host: string, list: [RegExp, string][]) => list.find(([re]) => re.test(host))?.[1]

/** Channel + source for a session from its landing attribution. */
export function classify(a: Attribution): { channel: string; source: string } {
  const src = (a.utm_source ?? '').toLowerCase().trim()
  const host = (a.ref ?? '').toLowerCase().replace(/^www\./, '')
  // Paid first: ad click ids or a paid medium (Facebook / Google / ChatGPT ads tagged with UTMs).
  if (a.fbclid || a.gclid || PAID_MEDIUM.test(a.utm_medium ?? '')) {
    const s = src || (a.fbclid ? 'facebook' : a.gclid ? 'google' : host || 'ads')
    return { channel: 'ads', source: match(s, AI_HOSTS) ?? match(s, SOCIAL_HOSTS) ?? match(s, SEARCH_HOSTS) ?? s }
  }
  // ChatGPT and Perplexity add utm_source=chatgpt.com / perplexity to the links they cite.
  for (const key of [src, host]) {
    if (!key) continue
    const ai = match(key, AI_HOSTS); if (ai) return { channel: 'ai', source: ai }
  }
  for (const key of [src, host]) {
    if (!key) continue
    const se = match(key, SEARCH_HOSTS); if (se) return { channel: 'search', source: se }
    const so = match(key, SOCIAL_HOSTS); if (so) return { channel: 'social', source: so }
  }
  if (src) return { channel: 'referral', source: src }
  if (host) return { channel: 'referral', source: host }
  return { channel: 'direct', source: '' }
}

export const CHANNEL_LABELS: Record<string, string> = {
  ai: 'AI search', ads: 'โฆษณา', search: 'Google / ค้นหา', social: 'โซเชียล', referral: 'เว็บอื่นลิงก์มา', direct: 'เข้าตรง / ไม่ทราบ',
}
export const PURPOSE_LABELS: Record<string, string> = {
  user: 'คนถาม AI แล้ว AI เปิดหน้าให้', search: 'เก็บเข้าดัชนีค้นหา', training: 'เก็บไปเทรนโมเดล',
}

/** Clicks that count as a contact (data-track values on LINE / phone links). */
export const isContactTarget = (t: string) => /^(line|call)\b/i.test(t)
