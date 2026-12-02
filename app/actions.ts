'use server'
import { after } from 'next/server'
import { headers } from 'next/headers'
import { prisma } from '@/lib/db'
import type { LeadKind } from '@/generated/prisma/enums'
import { getDict, hasLocale } from '@/lib/i18n'
import { classify } from '@/lib/analytics'
import { ipOf, rateLimited } from '@/lib/rateLimit'
import { notifyNewLead } from '@/lib/notify'
import { sendMetaEvent } from '@/lib/conversions'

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

  // flood guard: 5 forms per 10 minutes per IP
  const ip = ipOf(await headers())
  if (ip && rateLimited(`lead:${ip}`, 5, 10 * 60_000)) return { ok: false, error: err.busy }
  // a double submit (same phone within 10 minutes) doesn't create a second lead
  if (await prisma.lead.findFirst({ where: { phone, createdAt: { gte: new Date(Date.now() - 10 * 60_000) } }, select: { id: true } })) return { ok: true }

  // channel of the visit that sent the form: from its analytics session, else from the form's own UTMs
  const sid = str(form, 'sid', 64), vid = str(form, 'vid', 64)
  const prev = sid ? await prisma.analyticsEvent.findFirst({ where: { sessionId: sid }, orderBy: { id: 'desc' } }).catch(() => null) : null
  const utm = { utmSource: str(form, 'utm_source', 200), utmMedium: str(form, 'utm_medium', 200), utmCampaign: str(form, 'utm_campaign', 200) }
  const gclid = str(form, 'gclid', 300), fbclid = str(form, 'fbclid', 300)
  const { channel, source } = prev ?? classify({ utm_source: utm.utmSource, utm_medium: utm.utmMedium, gclid, fbclid })

  const lead = await prisma.lead.create({
    data: {
      kind, name, phone,
      lineId: str(form, 'lineId', 80), email: str(form, 'email', 120), company: str(form, 'company', 160),
      province: str(form, 'province', 80), message: str(form, 'message', 2000), productSlug: str(form, 'productSlug', 120),
      btu: int(form, 'btu'), quantity: int(form, 'quantity'),
      ...utm, gclid, fbclid, landingPage: str(form, 'landingPage', 300),
      sessionId: prev ? sid : '', channel, source,
    },
  })

  after(async () => {
    // Record the lead as an analytics event in the visitor's session, so the
    // admin can see which pages led to it.
    if (sid && vid) {
      try {
        await prisma.analyticsEvent.create({
          data: {
            type: 'lead', visitorId: vid, sessionId: sid, path: str(form, 'path', 300) || '/', target: kind, href: `lead:${lead.id}`,
            channel: prev?.channel ?? '', source: prev?.source ?? '', referrer: prev?.referrer ?? '', landing: prev?.landing ?? '',
            utmSource: prev?.utmSource ?? '', utmMedium: prev?.utmMedium ?? '', utmCampaign: prev?.utmCampaign ?? '', device: prev?.device ?? '', country: prev?.country ?? '',
          },
        })
      } catch {}
    }
    await Promise.all([notifyNewLead(lead), sendMetaEvent(lead, 'Lead')])
  })
  return { ok: true }
}
