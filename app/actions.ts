'use server'
import { prisma } from '@/lib/db'
import type { LeadKind } from '@/generated/prisma/enums'
import { getDict, hasLocale } from '@/lib/i18n'

export type LeadState = { ok: boolean; error?: string }

const KINDS: LeadKind[] = ['INSTALL', 'PROJECT', 'WHOLESALE', 'SERVICE']
const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? '').trim().slice(0, max)
const int = (f: FormData, k: string) => { const n = parseInt(str(f, k, 12), 10); return Number.isFinite(n) && n > 0 ? n : null }

export async function createLead(_prev: LeadState, form: FormData): Promise<LeadState> {
  if (str(form, 'website')) return { ok: true } // honeypot: bots fill hidden fields
  const lang = str(form, 'lang', 4)
  const err = getDict(hasLocale(lang) ? lang : 'th').form.errors
  const kind = str(form, 'kind') as LeadKind
  const name = str(form, 'name', 120)
  const phone = str(form, 'phone', 40)
  if (!KINDS.includes(kind)) return { ok: false, error: err.kind }
  if (!name) return { ok: false, error: err.name }
  if (phone.replace(/\D/g, '').length < 9) return { ok: false, error: err.phone }

  const lead = await prisma.lead.create({
    data: {
      kind, name, phone,
      lineId: str(form, 'lineId', 80), email: str(form, 'email', 120), company: str(form, 'company', 160),
      province: str(form, 'province', 80), message: str(form, 'message', 2000), productSlug: str(form, 'productSlug', 120),
      btu: int(form, 'btu'), quantity: int(form, 'quantity'),
      utmSource: str(form, 'utm_source', 200), utmMedium: str(form, 'utm_medium', 200), utmCampaign: str(form, 'utm_campaign', 200),
      gclid: str(form, 'gclid', 300), fbclid: str(form, 'fbclid', 300), landingPage: str(form, 'landingPage', 300),
    },
  })
  // Record the lead as an analytics event in the visitor's session, so the
  // admin can see which channel and pages led to it. Never blocks the lead.
  const sid = str(form, 'sid', 64), vid = str(form, 'vid', 64)
  if (sid && vid) {
    try {
      const prev = await prisma.analyticsEvent.findFirst({ where: { sessionId: sid }, orderBy: { id: 'desc' } })
      await prisma.analyticsEvent.create({
        data: {
          type: 'lead', visitorId: vid, sessionId: sid, path: str(form, 'path', 300) || '/', target: kind, href: `lead:${lead.id}`,
          channel: prev?.channel ?? '', source: prev?.source ?? '', referrer: prev?.referrer ?? '', landing: prev?.landing ?? '',
          utmSource: prev?.utmSource ?? '', utmMedium: prev?.utmMedium ?? '', utmCampaign: prev?.utmCampaign ?? '', device: prev?.device ?? '', country: prev?.country ?? '',
        },
      })
    } catch {}
  }
  // TODO: notify sales (LINE Messaging API / email) once the LINE OA is set up.
  return { ok: true }
}
