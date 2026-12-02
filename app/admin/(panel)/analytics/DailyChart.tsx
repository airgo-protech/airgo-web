// Daily visitors, stacked: AI-search visitors (brand red) on top of everyone
// else (blue). Colours validated as a pair for colour-blind separation
// (dataviz validator, light surface). Every bar has a hover tooltip, the legend
// names both series, and the numbers are also available as a table.
const AI = '#c0262c', OTHER = '#0074a2'
const label = (iso: string, opts: Intl.DateTimeFormatOptions) => new Date(`${iso}T00:00:00+07:00`).toLocaleDateString('th-TH', { ...opts, timeZone: 'Asia/Bangkok' })

export function DailyChart({ days }: { days: { date: string; ai: number; other: number }[] }) {
  const max = Math.max(1, ...days.map((x) => x.ai + x.other))
  // a round axis top: 1, 2, 5 × 10^n
  const pow = 10 ** Math.floor(Math.log10(max))
  const top = [1, 2, 5, 10].map((m) => m * pow).find((v) => v >= max) ?? max
  const ticks = [0, top / 2, top]
  const every = days.length > 45 ? 14 : days.length > 14 ? 7 : 1
  const total = days.reduce((a, x) => a + x.ai + x.other, 0)

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-4 text-xs text-ink">
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm" style={{ background: AI }} />มาจาก AI search</span>
        <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-sm" style={{ background: OTHER }} />ช่องทางอื่น</span>
      </div>
      {total === 0 ? (
        <p className="mt-4 rounded-lg bg-surface p-6 text-center text-sm text-muted">ยังไม่มีผู้เข้าชมในช่วงนี้ ข้อมูลจะเริ่มขึ้นหลังเปิดใช้</p>
      ) : (
        <div className="mt-3 grid grid-cols-[2.5rem_1fr] gap-2">
          <div className="relative h-48 text-right text-[11px] text-muted tabular-nums">
            {ticks.map((t) => <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (t / top) * 100}%` }}>{t.toLocaleString('th-TH')}</span>)}
          </div>
          <div>
            <div className="relative h-48">
              {ticks.map((t) => <div key={t} className="absolute inset-x-0 border-t border-rule" style={{ top: `${100 - (t / top) * 100}%` }} />)}
              <div className="absolute inset-0 flex items-end gap-[2px]">
                {days.map((x) => (
                  <div key={x.date} className="group relative flex h-full flex-1 flex-col justify-end" title={`${label(x.date, { day: 'numeric', month: 'short' })}: ${x.ai + x.other} คน (AI ${x.ai})`}>
                    <div className="flex flex-col gap-[2px] group-hover:opacity-80">
                      {x.ai > 0 && <div className="rounded-t-[3px]" style={{ height: `${(x.ai / top) * 192}px`, background: AI }} />}
                      {x.other > 0 && <div className={x.ai ? '' : 'rounded-t-[3px]'} style={{ height: `${(x.other / top) * 192}px`, background: OTHER }} />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-1 flex gap-[2px] text-[11px] text-muted">
              {days.map((x, i) => <span key={x.date} className="flex-1 truncate text-center">{i % every === 0 ? label(x.date, { day: 'numeric', month: 'short' }) : ''}</span>)}
            </div>
          </div>
        </div>
      )}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs text-muted">ดูเป็นตาราง</summary>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="w-full text-xs tabular-nums">
            <thead><tr className="border-b border-rule text-muted"><th className="py-1 text-left">วันที่</th><th className="text-right">AI search</th><th className="text-right">ช่องทางอื่น</th><th className="text-right">รวม</th></tr></thead>
            <tbody>{[...days].reverse().map((x) => <tr key={x.date} className="border-b border-rule/50"><td className="py-1">{label(x.date, { weekday: 'short', day: 'numeric', month: 'short' })}</td><td className="text-right">{x.ai}</td><td className="text-right">{x.other}</td><td className="text-right font-semibold">{x.ai + x.other}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  )
}
