import { company, lineHref, telHref } from '@/lib/site'
import { getDict, type Locale } from '@/lib/i18n'

// Floating LINE + call buttons, bottom-right on every page and screen size.
// Phones: round icon buttons in thumb reach. md+: pills that show the label.
// data-track marks them for ad conversion tracking (Google Ads / Meta Pixel).
export function FloatingContact({ lang }: { lang: Locale }) {
  const t = getDict(lang)
  const pill =
    'group flex items-center gap-2 rounded-full p-3.5 text-white shadow-lg shadow-black/20 ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 md:px-4 md:py-3'
  return (
    <div
      className="fixed right-4 z-50 flex flex-col items-end gap-3 md:right-6"
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      {company.lineId && (
        <a href={lineHref(company.lineId)} target="_blank" rel="noopener" data-track="line" aria-label={`${t.chatLine} ${company.lineId}`} className={`${pill} relative bg-line focus-visible:outline-line`}>
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-line opacity-30 motion-reduce:hidden" aria-hidden />
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 3C6.48 3 2 6.6 2 11.04c0 3.98 3.55 7.3 8.35 7.94.33.07.77.22.89.5.1.25.07.65.03.9l-.14.86c-.04.25-.2.99.87.54 1.07-.45 5.8-3.42 7.92-5.85C21.38 14.28 22 12.73 22 11.04 22 6.6 17.52 3 12 3Zm-3.6 10.47H6.42a.52.52 0 0 1-.52-.52V9a.52.52 0 1 1 1.04 0v3.43H8.4a.52.52 0 1 1 0 1.04Zm2.05-.52a.52.52 0 1 1-1.04 0V9a.52.52 0 1 1 1.04 0v3.95Zm4.76 0a.52.52 0 0 1-.94.3l-2.03-2.76v2.46a.52.52 0 1 1-1.04 0V9a.52.52 0 0 1 .94-.3l2.03 2.76V9a.52.52 0 1 1 1.04 0v3.95Zm3.2-2.5a.52.52 0 1 1 0 1.04h-1.46v.94h1.46a.52.52 0 1 1 0 1.04h-1.98a.52.52 0 0 1-.52-.52V9c0-.29.23-.52.52-.52h1.98a.52.52 0 1 1 0 1.04h-1.46v.94h1.46Z" />
          </svg>
          <span className="hidden text-sm font-semibold md:inline">{t.chatLine}</span>
        </a>
      )}
      <a href={telHref(company.phone)} data-track="call" aria-label={`${t.call} ${company.phone}`} className={`${pill} bg-brand focus-visible:outline-brand`}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
        </svg>
        <span className="hidden text-sm font-semibold md:inline">{company.phone}</span>
      </a>
    </div>
  )
}
