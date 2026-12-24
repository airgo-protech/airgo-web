'use client'
import { memo, useCallback, useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { decodeCsv, parsePriceCsv } from '@/lib/priceCsv'
import { savePrices, type PriceChange, type PriceResult } from './actions'

type Field = 'priceCost' | 'refListPrice' | 'priceFull' | 'pricePublic' | 'refModernair' | 'refHomepro'
type Spec = { id: string; productId: string; brand: string; type: string; model: string; nameTh: string; hidden: boolean; btu: number; unitModel: string; costUnreadable: boolean } & Record<Field, number | null>
type Edit = Partial<Record<Field, string>>

const FIELDS: { key: Field; label: string; internal?: boolean }[] = [
  { key: 'priceCost', label: 'ราคาทุน', internal: true },
  { key: 'refListPrice', label: 'ราคาเต็ม', internal: true },
  { key: 'priceFull', label: 'ราคาโชว์เต็ม' },
  { key: 'pricePublic', label: 'ราคาโชว์ลด' },
  { key: 'refModernair', label: 'ModernAir', internal: true },
  { key: 'refHomepro', label: 'HomePro', internal: true },
]
const baht = (n: number) => n.toLocaleString('en-US')
const parse = (v: string) => { const n = parseInt(v.replace(/\D/g, ''), 10); return n > 0 ? n : null }

const valueOf = (s: Spec, e: Edit | undefined, f: Field) => (e?.[f] === undefined ? s[f] : parse(e[f]))

// memo: "ทั้งหมด" has over 500 rows, and typing should only redraw the row being edited
const Row = memo(function Row({ s, edit, pending, costLocked, onEdit }: { s: Spec; edit: Edit | undefined; pending: boolean; costLocked: boolean; onEdit: (id: string, f: Field, v: string) => void }) {
  const sale = valueOf(s, edit, 'pricePublic'), full = valueOf(s, edit, 'priceFull'), cost = valueOf(s, edit, 'priceCost')
  const left = sale != null && cost != null ? sale - cost : null
  return (
    <tr className="border-t border-rule">
      <td className="whitespace-nowrap px-3 py-1.5 font-medium">{s.brand}</td>
      <td className="min-w-24 px-3 py-1.5 text-xs text-muted">{s.type}</td>
      <td className="min-w-52 px-3 py-1.5">
        <a href={`/admin/products/${s.productId}`} title={s.nameTh} className="font-semibold text-heading hover:text-brand hover:underline">{s.unitModel}</a>
        <span className="block text-xs text-muted">{s.btu.toLocaleString('en-US')} BTU · {s.model}{s.hidden && ' · ซ่อนจากหน้าเว็บ'}</span>
      </td>
      {FIELDS.map((f) => (
        <td key={f.key} className="px-2 py-1.5 text-right">
          <input inputMode="numeric" disabled={pending || (f.key === 'priceCost' && costLocked)} aria-label={`${f.label} ${s.unitModel}`} placeholder={f.key === 'priceCost' && s.costUnreadable ? 'อ่านไม่ได้' : f.internal ? '—' : 'ไม่แสดง'}
            value={edit?.[f.key] ?? s[f.key]?.toLocaleString('en-US') ?? ''}
            onChange={(e) => onEdit(s.id, f.key, e.target.value)}
            className={`w-24 rounded-md border px-2 py-1.5 text-right outline-none focus:border-brand focus:ring-1 focus:ring-brand/30 ${valueOf(s, edit, f.key) !== s[f.key] ? 'border-amber-500 bg-amber-50' : f.internal ? 'border-rule bg-surface' : 'border-rule bg-white'}`} />
          {f.key === 'priceFull' && sale != null && full != null && full <= sale && <span className="mt-0.5 block text-[11px] text-amber-700">ไม่สูงกว่าราคาลด จึงไม่แสดง</span>}
        </td>
      ))}
      <td className={`whitespace-nowrap px-3 py-1.5 text-right font-semibold ${left == null ? 'text-muted' : left < 0 ? 'text-red-600' : 'text-emerald-700'}`}>{left == null ? '—' : baht(left)}</td>
    </tr>
  )
})

export function PriceTable({ specs, costLocked }: { specs: Spec[]; costLocked: boolean }) {
  const router = useRouter()
  const [edits, setEdits] = useState<Record<string, Edit>>({})
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [result, setResult] = useState<PriceResult>({})
  const [pending, start] = useTransition()

  const onEdit = useCallback((id: string, f: Field, v: string) => {
    setResult({})
    setEdits((all) => ({ ...all, [id]: { ...all[id], [f]: v } }))
  }, [])
  const changes: PriceChange[] = specs.flatMap((s) => {
    const changed = FIELDS.filter((f) => valueOf(s, edits[s.id], f.key) !== s[f.key])
    return changed.length ? [{ id: s.id, ...Object.fromEntries(changed.map((f) => [f.key, valueOf(s, edits[s.id], f.key)])) }] : []
  })
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const matches = specs.filter((s) => { const text = `${s.brand} ${s.type} ${s.model} ${s.unitModel} ${s.nameTh} ${s.btu}`.toLowerCase(); return words.every((w) => text.includes(w)) })
  // every type of this page's brand, counted within the search
  const types = [...new Set(specs.map((s) => s.type))].map((name) => ({ name, count: matches.filter((s) => s.type === name).length }))
  const shown = type ? matches.filter((s) => s.type === type) : matches
  const dirty = changes.length > 0

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  // Only fills the boxes: nothing is saved until "บันทึก".
  const importCsv = async (file: File) => {
    const csv = parsePriceCsv(decodeCsv(await file.arrayBuffer()))
    if (!csv) return setResult({ error: 'อ่านไฟล์ไม่ได้: ต้องเป็นไฟล์ CSV ที่มีหัวคอลัมน์ "รุ่น" และราคาอย่างน้อย 1 คอลัมน์' })
    const byModel = new Map(specs.map((s) => [s.unitModel, s.id]))
    const next = { ...edits }
    const unknown: string[] = []
    let found = 0, shownChanges = 0
    for (const { model, cells } of csv.rows) {
      const id = byModel.get(model)
      if (!id) { unknown.push(model); continue }
      if (costLocked) delete cells.priceCost
      found++
      const s = specs.find((x) => x.id === id)!
      if ((['priceFull', 'pricePublic'] as const).some((f) => cells[f] && parse(cells[f]) !== s[f])) shownChanges++
      next[id] = { ...next[id], ...cells }
    }
    if (!found) return setResult({ error: 'ไม่พบรุ่นในหน้านี้จากไฟล์' })
    setEdits(next)
    const list = (label: string, models: string[]) => (models.length ? ` · ${label} ${models.length}: ${models.slice(0, 3).join(', ')}${models.length > 3 ? '…' : ''}` : '')
    setResult({ ok: `อ่านไฟล์แล้ว พบ ${found} ขนาดในหน้านี้ ตรวจแล้วกดบันทึก${shownChanges ? ` · ราคาที่ลูกค้าเห็นจะเปลี่ยน ${shownChanges} ขนาด` : ''}${list('ไม่พบในหน้านี้', unknown)}${list('ราคาไม่ถูกต้อง', csv.bad)}` })
  }

  const save = () => start(async () => {
    const r = await savePrices(changes)
    setResult(r)
    if (r.ok) start(() => { setEdits({}); router.refresh() })
  })

  return (
    <form className="mt-2" onSubmit={(e) => { e.preventDefault(); if (dirty) save() }}>
      <div role="group" aria-label="ชนิดแอร์" className="mb-3 flex flex-wrap gap-2 text-sm">
        {[{ name: '', count: matches.length }, ...types].map((t) => (
          <button key={t.name} type="button" aria-pressed={t.name === type} onClick={() => setType(t.name)}
            className={`rounded-lg border px-3 py-1.5 font-medium ${t.name === type ? 'border-brand bg-brand-soft text-brand' : 'border-rule bg-white text-ink hover:border-brand'}`}>{t.name || 'ทุกชนิด'} <span className="text-xs font-normal text-muted">{t.count}</span></button>
        ))}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="ค้นหารุ่น" placeholder="ค้นหารุ่น เช่น FTKM 12" className="w-full max-w-xs rounded-lg border border-rule bg-white px-3 py-2 text-sm outline-none focus:border-brand" />
        <p className="text-sm text-muted">แสดง {shown.length} จาก {specs.length} ขนาด</p>
      </div>
      <div className="max-h-[70vh] overflow-auto rounded-2xl border border-rule bg-white">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="bg-surface text-left text-xs font-semibold text-muted">
              <th className="px-3 py-2">แบรนด์</th><th className="px-3 py-2">ชนิด</th><th className="px-3 py-2">ชื่อรุ่น</th>
              {FIELDS.map((f) => <th key={f.key} className="whitespace-nowrap px-3 py-2 text-right">{f.label}</th>)}
              <th className="whitespace-nowrap px-3 py-2 text-right">ลด − ทุน</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((s) => <Row key={s.id} s={s} edit={edits[s.id]} pending={pending} costLocked={costLocked} onEdit={onEdit} />)}
            {!shown.length && <tr><td colSpan={FIELDS.length + 4} className="px-3 py-8 text-center text-muted">ไม่พบรุ่นที่ค้นหา</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="sticky bottom-0 mt-3 flex flex-wrap items-center gap-3 border-t border-rule bg-white p-3">
        <button disabled={!dirty || pending} className="btn btn-primary !py-2 text-sm disabled:opacity-60">{pending ? 'กำลังบันทึก…' : dirty ? `บันทึก ${changes.length} ขนาด` : 'บันทึก'}</button>
        {dirty && !pending && <button type="button" onClick={() => { setEdits({}); setResult({}) }} className="btn btn-ghost !py-2 text-sm">ยกเลิกที่แก้</button>}
        <label className="btn btn-ghost cursor-pointer !py-2 text-sm">นำเข้า CSV
          <input type="file" accept=".csv,text/csv" disabled={pending} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importCsv(f) }} />
        </label>
        <p role="status" className={`text-sm font-medium ${result.error ? 'text-red-600' : 'text-emerald-700'}`}>{result.error ?? result.ok}</p>
      </div>
    </form>
  )
}
