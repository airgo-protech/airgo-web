import { SHOW_OFFER_NOTES } from '@/lib/catalogOpen'
import type { Dict } from '@/lib/i18n'

/** The wholesale offer, next to the prices. Links to the page's quote form (#quote). */
export function BulkPriceNote({ t, slim }: { t: Dict['bulk']; slim?: boolean }) {
  if (!SHOW_OFFER_NOTES) return null
  if (slim) {
    return (
      <a href="#quote" className="group mt-4 block border-l-4 border-brand bg-brand-soft px-3 py-2 text-sm text-ink">
        <b className="text-heading">{t.offer}</b> <span className="whitespace-nowrap font-semibold text-brand group-hover:underline">{t.button} →</span>
        <span className="block text-xs text-muted">{t.who}</span>
      </a>
    )
  }
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-l-4 border-brand bg-brand-soft px-4 py-3">
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-semibold text-heading">{t.offer}</p>
        <p className="text-sm text-ink">{t.who}</p>
      </div>
      <a href="#quote" className="btn btn-primary">{t.button}</a>
    </div>
  )
}
