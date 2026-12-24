// Reads the price form filled in Excel and saved as CSV (admin price page).
export type PriceCsvField = 'priceCost' | 'refListPrice' | 'priceFull' | 'pricePublic' | 'refModernair' | 'refHomepro'
export type PriceCsvRow = { model: string; cells: Partial<Record<PriceCsvField, string>> }

const HEADERS: Record<PriceCsvField, string> = { priceCost: 'ราคาทุน', refListPrice: 'ราคาเต็ม', priceFull: 'ราคาโชว์เต็ม', pricePublic: 'ราคาโชว์ลด', refModernair: 'ModernAir', refHomepro: 'HomePro' }

/** Excel saves "CSV UTF-8" or, on Thai Windows, plain CSV in windows-874. */
export function decodeCsv(bytes: ArrayBuffer) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes) } catch { return new TextDecoder('windows-874').decode(bytes) }
}

function table(text: string, sep: string) {
  const rows: string[][] = [[]]
  let cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++ } else quoted = false }
    else if (c === '"') quoted = true
    else if (c === sep || c === '\n') { rows[rows.length - 1].push(cell.trim()); cell = ''; if (c === '\n') rows.push([]) }
    else if (c !== '\r') cell += c
  }
  rows[rows.length - 1].push(cell.trim())
  return rows
}

/** Rows with at least one price, or null when the header row is missing. Bad prices are listed by model. */
export function parsePriceCsv(text: string): { rows: PriceCsvRow[]; bad: string[] } | null {
  for (const sep of [',', ';', '\t']) {
    const all = table(text.replace(/^\uFEFF/, ''), sep)
    const head = all.findIndex((r) => r.includes('รุ่น') && Object.values(HEADERS).some((h) => r.includes(h)))
    if (head < 0) continue
    const model = all[head].indexOf('รุ่น')
    const cols = (Object.keys(HEADERS) as PriceCsvField[]).map((f) => [f, all[head].indexOf(HEADERS[f])] as const).filter(([, i]) => i >= 0)
    const rows: PriceCsvRow[] = [], bad: string[] = []
    for (const r of all.slice(head + 1)) {
      const cells: PriceCsvRow['cells'] = {}
      for (const [f, i] of cols) {
        const v = (r[i] ?? '').replace(/[,\s฿]/g, '')
        if (!v || v === '-') continue // empty = keep the saved price
        const n = Math.round(Number(v))
        if (n > 0 && n < 10_000_000) cells[f] = String(n)
        else bad.push(r[model])
      }
      if (r[model] && Object.keys(cells).length) rows.push({ model: r[model], cells })
    }
    return { rows, bad }
  }
  return null
}
