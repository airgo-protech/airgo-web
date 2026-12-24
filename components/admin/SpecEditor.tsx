'use client'
import { Fragment, useState } from 'react'
import { SPEC_GROUPS } from '@/lib/specFields'

export type EditorSpec = { id: string; btu: number; unitModel: string; pricePublic: number | null; priceFull: number | null; priceInstalled: number | null; priceUnitOnly: number | null; priceWholesale: number | null } & Record<string, unknown>
type Col = { key: string; isNew: boolean; init: EditorSpec | null }

const cell = 'w-full min-w-[130px] rounded-md border border-rule bg-white px-2 py-1.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand/30 disabled:bg-surface disabled:text-muted'
const show = (v: unknown) => (v == null ? '' : String(v))

/**
 * Spreadsheet-style editor: one column per size, one row per catalog field.
 * Submits spec[<key>][<field>] (key = existing id or new-N), specKeys and deleteSpecs.
 * techLocked: catalog fields come from the factory data feed (Tasaki, Daikin, Samsung, LG, Trane) — prices stay editable.
 */
export function SpecEditor({ specs, techLocked }: { specs: EditorSpec[]; techLocked: boolean }) {
  const [cols, setCols] = useState<Col[]>(specs.map((s) => ({ key: s.id, isNew: false, init: s })))
  const [deleted, setDeleted] = useState<string[]>([])
  const [n, setN] = useState(0)

  const add = () => { setCols((c) => [...c, { key: `new-${n}`, isNew: true, init: null }]); setN(n + 1) }
  const remove = (col: Col) => {
    if (!confirm('ลบขนาดนี้?')) return
    setCols((c) => c.filter((x) => x.key !== col.key))
    if (!col.isNew) setDeleted((d) => [...d, col.key])
  }
  const name = (col: Col, f: string) => `spec[${col.key}][${f}]`
  const row = (label: string, render: (col: Col) => React.ReactNode, hint?: string) => (
    <tr className="border-t border-rule">
      <th scope="row" className="sticky left-0 z-10 w-56 min-w-56 bg-white px-3 py-1.5 text-left text-xs font-medium text-muted">
        {label}{hint && <span className="block text-[10px] font-normal text-muted/70">เช่น {hint}</span>}
      </th>
      {cols.map((c) => <td key={c.key} className="px-1.5 py-1">{render(c)}</td>)}
    </tr>
  )

  return (
    <div>
      {cols.map((c) => <input key={c.key} type="hidden" name="specKeys" value={c.key} />)}
      {deleted.map((id) => <input key={id} type="hidden" name="deleteSpecs" value={id} />)}
      {techLocked && <p className="mb-3 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-800">สเปกของรุ่นนี้อัปเดตจากแคตตาล็อกของผู้ผลิตอัตโนมัติทุกครั้งที่ deploy จึงแก้ได้เฉพาะราคา</p>}
      <div className="overflow-x-auto rounded-xl border border-rule">
        <table className="text-sm">
          <thead>
            <tr className="bg-surface">
              <th className="sticky left-0 z-10 bg-surface px-3 py-2 text-left text-xs font-semibold text-muted">ขนาด</th>
              {cols.map((c) => (
                <th key={c.key} className="px-1.5 py-2">
                  <div className="flex items-center gap-1">
                    <input name={name(c, 'btu')} required inputMode="numeric" placeholder="BTU เช่น 12000" defaultValue={show(c.init?.btu)} disabled={techLocked && !c.isNew} className={`${cell} font-semibold`} />
                    {!(techLocked && !c.isNew) && <button type="button" onClick={() => remove(c)} className="rounded px-1.5 text-red-600 hover:bg-red-50" aria-label="ลบขนาดนี้">✕</button>}
                  </div>
                  {techLocked && !c.isNew && <input type="hidden" name={name(c, 'btu')} value={show(c.init?.btu)} />}
                </th>
              ))}
              <th className="px-2 py-2"><button type="button" onClick={add} disabled={techLocked} className="whitespace-nowrap rounded-lg border border-dashed border-brand px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft disabled:opacity-30">+ เพิ่มขนาด</button></th>
            </tr>
          </thead>
          <tbody>
            {row('รุ่น (FCU / CDU)', (c) => (
              <>
                <input name={name(c, 'unitModel')} defaultValue={show(c.init?.unitModel)} disabled={techLocked && !c.isNew} placeholder="FTKF12 / RKF12" className={cell} />
                {techLocked && !c.isNew && <input type="hidden" name={name(c, 'unitModel')} value={show(c.init?.unitModel)} />}
              </>
            ))}
            <tr className="bg-brand-soft"><th colSpan={cols.length + 2} className="sticky left-0 px-3 py-1.5 text-left text-xs font-bold text-brand">ราคา (บาท / ชุด)</th></tr>
            {row('ราคาขายปลีก (แสดงบนเว็บ)', (c) => <input name={name(c, 'pricePublic')} inputMode="numeric" defaultValue={show(c.init?.pricePublic)} className={`${cell} text-right`} />)}
            {row('ราคาเต็ม (ขีดฆ่าบนเว็บ)', (c) => <input name={name(c, 'priceFull')} inputMode="numeric" defaultValue={show(c.init?.priceFull)} className={`${cell} text-right`} />)}
            {row('พร้อมติดตั้ง (ภายใน)', (c) => <input name={name(c, 'priceInstalled')} inputMode="numeric" defaultValue={show(c.init?.priceInstalled)} className={`${cell} text-right`} />)}
            {row('ไม่รวมติดตั้ง (ภายใน)', (c) => <input name={name(c, 'priceUnitOnly')} inputMode="numeric" defaultValue={show(c.init?.priceUnitOnly)} className={`${cell} text-right`} />)}
            {row('ราคาส่ง (ภายใน)', (c) => <input name={name(c, 'priceWholesale')} inputMode="numeric" defaultValue={show(c.init?.priceWholesale)} className={`${cell} text-right`} />)}
            {SPEC_GROUPS.map((g) => (
              <Fragment key={g.title}>
                <tr className="bg-brand-soft"><th colSpan={cols.length + 2} className="sticky left-0 px-3 py-1.5 text-left text-xs font-bold text-brand">{g.title}</th></tr>
                {g.fields.map((f) => (
                  <Fragment key={f.key}>
                    {row(f.label, (c) => (
                      <input name={name(c, f.key)} defaultValue={show(c.init?.[f.key])} disabled={techLocked && !c.isNew}
                        inputMode={f.kind === 'str' ? undefined : 'decimal'} className={cell} />
                    ), f.hint)}
                  </Fragment>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      {cols.length === 0 && <p className="mt-2 text-sm text-muted">ยังไม่มีขนาด กด &quot;+ เพิ่มขนาด&quot; เพื่อเริ่มกรอกสเปก</p>}
    </div>
  )
}
