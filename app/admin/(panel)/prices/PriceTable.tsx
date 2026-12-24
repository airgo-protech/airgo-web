'use client'
import { Fragment, useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { savePrices, type PriceChange, type PriceResult } from './actions'

type Field = 'pricePublic' | 'priceFull' | 'priceCost' | 'refHomepro' | 'refModernair'
type Spec = { id: string; btu: number; unitModel: string; costUnreadable: boolean } & Record<Field, number | null>
type Product = { id: string; model: string; nameTh: string; hidden: boolean; specs: Spec[] }

const FIELDS: { key: Field; label: string; internal?: boolean }[] = [
  { key: 'priceCost', label: 'ทุน + VAT', internal: true },
  { key: 'refHomepro', label: 'HomePro', internal: true },
  { key: 'refModernair', label: 'ModernAir', internal: true },
  { key: 'pricePublic', label: 'ราคาขายปลีก' },
  { key: 'priceFull', label: 'ราคาเต็ม' },
]
const baht = (n: number) => n.toLocaleString('en-US')
const parse = (v: string) => { const n = parseInt(v.replace(/\D/g, ''), 10); return n > 0 ? n : null }

export function PriceTable({ products, costLocked }: { products: Product[]; costLocked: boolean }) {
  const router = useRouter()
  const [edits, setEdits] = useState<Record<string, Partial<Record<Field, string>>>>({})
  const [result, setResult] = useState<PriceResult>({})
  const [pending, start] = useTransition()

  const value = (s: Spec, f: Field) => { const e = edits[s.id]?.[f]; return e === undefined ? s[f] : parse(e) }
  const changes: PriceChange[] = products.flatMap((p) => p.specs).flatMap((s) => {
    const changed = FIELDS.filter((f) => value(s, f.key) !== s[f.key])
    return changed.length ? [{ id: s.id, ...Object.fromEntries(changed.map((f) => [f.key, value(s, f.key)])) }] : []
  })
  const dirty = changes.length > 0

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  // CSV: model (as in the table), cost, HomePro, ModernAir. Only fills the boxes: nothing is saved until "บันทึก".
  const importCsv = async (file: File) => {
    const byModel = new Map(products.flatMap((p) => p.specs).map((s) => [s.unitModel, s.id]))
    const next = { ...edits }
    let found = 0
    for (const line of (await file.text()).replace(/^\uFEFF/, '').split(/\r?\n/)) {
      const [model, cost, homepro, modernair] = line.split(',').map((v) => v.trim())
      const id = byModel.get(model)
      if (!id) continue
      found++
      const cells = { priceCost: costLocked ? '' : cost, refHomepro: homepro, refModernair: modernair }
      next[id] = { ...next[id], ...Object.fromEntries(Object.entries(cells).filter(([, v]) => v)) }
    }
    setEdits(next)
    setResult(found ? { ok: `อ่านไฟล์แล้ว พบ ${found} ขนาดของแบรนด์นี้ ตรวจแล้วกดบันทึก` } : { error: 'ไม่พบรุ่นของแบรนด์นี้ในไฟล์' })
  }

  const save = () => start(async () => {
    const r = await savePrices(changes)
    setResult(r)
    if (r.ok) start(() => { setEdits({}); router.refresh() })
  })

  return (
    <form className="mt-4" onSubmit={(e) => { e.preventDefault(); if (dirty) save() }}>
      <div className="overflow-x-auto rounded-2xl border border-rule bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface text-left text-xs font-semibold text-muted">
              <th className="px-3 py-2">BTU</th><th className="px-3 py-2">รุ่น (FCU / CDU)</th>
              {FIELDS.map((f) => <th key={f.key} className="px-3 py-2 text-right">{f.label}</th>)}
              <th className="px-3 py-2 text-right">ขาย − ทุน</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <Fragment key={p.id}>
                <tr className="border-t border-rule bg-brand-soft">
                  <th colSpan={FIELDS.length + 3} className="px-3 py-1.5 text-left">
                    <a href={`/admin/products/${p.id}`} className="font-bold text-brand hover:underline">{p.model}</a>
                    <span className="ml-2 text-xs font-normal text-muted">{p.nameTh}{p.hidden && ' · ซ่อนจากหน้าเว็บ'}</span>
                  </th>
                </tr>
                {p.specs.map((s) => {
                  const sale = value(s, 'pricePublic'), full = value(s, 'priceFull'), cost = value(s, 'priceCost')
                  const left = sale != null && cost != null ? sale - cost : null
                  return (
                    <tr key={s.id} className="border-t border-rule">
                      <td className="whitespace-nowrap px-3 py-1.5 font-medium">{s.btu.toLocaleString('en-US')}</td>
                      <td className="min-w-40 px-3 py-1.5 text-xs text-muted">{s.unitModel}</td>
                      {FIELDS.map((f) => (
                        <td key={f.key} className="px-3 py-1.5 text-right">
                          <input inputMode="numeric" disabled={pending || (f.key === 'priceCost' && costLocked)} aria-label={`${f.label} ${s.unitModel}`} placeholder={f.key === 'priceCost' && s.costUnreadable ? 'อ่านไม่ได้' : f.internal ? '—' : 'ไม่แสดง'}
                            value={edits[s.id]?.[f.key] ?? s[f.key]?.toLocaleString('en-US') ?? ''}
                            onChange={(e) => { const v = e.target.value; setResult({}); setEdits((all) => ({ ...all, [s.id]: { ...all[s.id], [f.key]: v } })) }}
                            className={`w-24 rounded-md border px-2 py-1.5 text-right outline-none focus:border-brand focus:ring-1 focus:ring-brand/30 ${value(s, f.key) !== s[f.key] ? 'border-amber-500 bg-amber-50' : f.internal ? 'border-rule bg-surface' : 'border-rule bg-white'}`} />
                          {f.key === 'priceFull' && sale != null && full != null && full <= sale && <span className="mt-0.5 block text-[11px] text-amber-700">ไม่สูงกว่าราคาขายปลีก จึงไม่แสดง</span>}
                        </td>
                      ))}
                      <td className={`whitespace-nowrap px-3 py-1.5 text-right font-semibold ${left == null ? 'text-muted' : left < 0 ? 'text-red-600' : 'text-emerald-700'}`}>{left == null ? '—' : baht(left)}</td>
                    </tr>
                  )
                })}
              </Fragment>
            ))}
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
