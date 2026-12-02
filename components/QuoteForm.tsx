'use client'
import { useActionState } from 'react'
import { createLead, type LeadState } from '@/app/actions'
import { readAttribution } from './AttributionCapture'
import { analyticsIds } from './Analytics'
import type { Dict, Locale } from '@/lib/i18n'

type Props = { lang: Locale; t: Dict['form']; defaultKind?: string; productSlug?: string; productLabel?: string; btuOptions?: number[] }

const field = 'w-full rounded-xl border border-rule bg-card px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const KINDS = ['INSTALL', 'PROJECT', 'WHOLESALE', 'SERVICE'] as const

export function QuoteForm({ lang, t, defaultKind = 'INSTALL', productSlug = '', productLabel, btuOptions }: Props) {
  const [state, action, pending] = useActionState<LeadState, FormData>(async (prev, fd) => {
    for (const [k, v] of Object.entries(readAttribution())) fd.set(k, v)
    // link the lead to this visitor's analytics journey
    const ids = analyticsIds(); fd.set('sid', ids.sid); fd.set('vid', ids.vid); fd.set('path', location.pathname)
    return createLead(prev, fd)
  }, { ok: false })

  if (state.ok) {
    return (
      <div role="status" className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <p className="text-lg font-bold text-emerald-600">{t.doneTitle}</p>
        <p className="mt-1 text-sm text-ink/80">{t.doneBody}</p>
      </div>
    )
  }

  return (
    <form action={action} className="grid gap-3">
      {productLabel && <p className="rounded-xl bg-brand-soft px-3.5 py-2.5 text-sm text-ink">{t.interested} <b>{productLabel}</b></p>}
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="productSlug" value={productSlug} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-heading">{t.kind}</legend>
        <div className="grid grid-cols-2 gap-2">
          {KINDS.map((k) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 rounded-xl border border-rule bg-card px-3 py-2.5 text-sm text-ink has-checked:border-brand has-checked:bg-brand-soft">
              <input type="radio" name="kind" value={k} defaultChecked={k === defaultKind} className="accent-[var(--brand)]" />
              {t.kinds[k]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-heading">{t.name}<input name="name" required autoComplete="name" className={field} /></label>
        <label className="grid gap-1 text-sm font-medium text-heading">{t.phone}<input name="phone" required type="tel" inputMode="tel" autoComplete="tel" className={field} /></label>
        <label className="grid gap-1 text-sm font-medium text-heading">{t.lineId}<input name="lineId" className={field} /></label>
        <label className="grid gap-1 text-sm font-medium text-heading">{t.company}<input name="company" autoComplete="organization" className={field} /></label>
        {btuOptions && btuOptions.length > 0 && (
          <label className="grid gap-1 text-sm font-medium text-heading">{t.btu}
            <select name="btu" className={field} defaultValue="">
              <option value="">{t.notSure}</option>
              {btuOptions.map((b) => <option key={b} value={b}>{b.toLocaleString('en-US')} BTU</option>)}
            </select>
          </label>
        )}
        <label className="grid gap-1 text-sm font-medium text-heading">{t.qty}<input name="quantity" type="number" min={1} inputMode="numeric" className={field} /></label>
        <label className="grid gap-1 text-sm font-medium text-heading">{t.province}<input name="province" className={field} /></label>
        <label className="grid gap-1 text-sm font-medium text-heading">{t.email}<input name="email" type="email" autoComplete="email" className={field} /></label>
      </div>
      <label className="grid gap-1 text-sm font-medium text-heading">{t.message}<textarea name="message" rows={3} className={field} placeholder={t.messagePh} /></label>
      {state.error && <p role="alert" className="text-sm font-medium text-red-600">{state.error}</p>}
      <button disabled={pending} className="btn btn-primary w-full disabled:opacity-60">{pending ? t.sending : t.submit}</button>
      <p className="text-xs text-muted">{t.privacy}</p>
    </form>
  )
}
