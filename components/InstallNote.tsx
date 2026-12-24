import type { Dict } from '@/lib/i18n'

/** What installation costs, under the prices. */
export function InstallNote({ t }: { t: Dict['install'] }) {
  return (
    <div className="mt-4 border-l-4 border-tasaki bg-surface px-4 py-3">
      <p className="font-semibold text-heading">{t.price}</p>
      <p className="text-sm text-ink">{t.promise}</p>
    </div>
  )
}
