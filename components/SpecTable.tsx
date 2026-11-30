'use client'
import { Fragment, useEffect, useRef, useState } from 'react'

// Public spec row: the server strips internal prices (unit-only, wholesale)
// before passing specs here, so they never reach the browser.
export type PublicSpec = {
  id: string
  btu: number
  unitModel: string
  priceInstalled: number | null
  nominalAirFlowCfm: number | null
  powerSourceOverallVPhHz: string
  nominalCoolingBtu: number | null
  powerInputW: number | null
  seer: number | null
  energyLabelStars: number | null
  matchingCoolingCapacityW: number | null
  cop: number | null
  iplv: number | null
  totalRunningAmpA: number | null
  tisStandardNo: string
  powerSourceVPhHz: string
  indoorCoilType: string
  indoorFanType: string
  indoorFanQty: number | null
  indoorMotorType: string
  indoorFanPowerOutputW: number | null
  indoorDimensionMm: string
  indoorWeightKg: number | null
  outdoorPowerSourceVPhHz: string
  compressorType: string
  compressorPowerInputW: number | null
  condenserCoilType: string
  outdoorFanType: string
  outdoorFanQty: number | null
  outdoorMotorType: string
  outdoorFanPowerOutputW: number | null
  outdoorFanRlaAmp: number | null
  outdoorDimensionMm: string
  outdoorWeightKg: number | null
  shippingWeightKg: number | null
  refrigerant: string
  meteringDevice: string
  refrigerantCircuits: number | null
  refrigerantChargeKg: number | null
  connectionSuctionIn: string
  connectionLiquidIn: string
  connectionDrainIn: string
  connectionWaterInOut: string
  waterFlowRate: string
  waterPressureDropKpa: number | null
  maxIndoorUnits: number | null
}

type Row = { label: string; render: (s: PublicSpec) => React.ReactNode; has: (s: PublicSpec) => boolean }
type Section = { title: string; rows: Row[] }

const nf = (n: number) => n.toLocaleString('en-US')
const TIS_CIRCLE = ['2134-2565', '1529-2561']

function EnergyLabel({ stars }: { stars: number }) {
  const n = Math.max(0, Math.min(5, stars))
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/badges/energy-label-${n}.png`} alt={`ฉลากเบอร์ 5${n ? ` ${n} ดาว` : ''}`} className="mx-auto h-8 w-auto" />
}

function TisBadge({ value }: { value: string }) {
  const diamond = value.includes('1155-2557')
  const circle = TIS_CIRCLE.filter((n) => value.includes(n))
  if (!diamond && !circle.length) return <>{value}</>
  return (
    <div className="flex items-start justify-center gap-1.5">
      {diamond && (
        <div className="flex flex-col items-center gap-0.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/badges/tis-diamond.png" alt="มอก.1155-2557" className="tis-icon h-6 w-auto" />
          <span className="whitespace-nowrap text-[9px] leading-tight text-muted">มอก.1155-2557</span>
        </div>
      )}
      {circle.length > 0 && (
        <div className="flex flex-col items-center gap-0.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/badges/tis-circle.png" alt={circle.map((n) => `มอก.${n}`).join(', ')} className="tis-icon h-6 w-auto" />
          <span className="text-[9px] leading-tight text-muted">{circle.map((n) => <span key={n} className="block whitespace-nowrap">มอก.{n}</span>)}</span>
        </div>
      )}
    </div>
  )
}

// Same five blocks, in the same order, as the manufacturer's catalog sheet.
function sections(en: boolean): Section[] {
  const t = (th: string, e: string) => (en ? e : th)
  const str = (label: string, get: (s: PublicSpec) => string): Row => ({ label, render: (s) => get(s) || '—', has: (s) => !!get(s) })
  const num = (label: string, get: (s: PublicSpec) => number | null, fmt: (n: number) => React.ReactNode = nf): Row =>
    ({ label, render: (s) => { const v = get(s); return v == null ? '—' : fmt(v) }, has: (s) => get(s) != null })
  return [
    {
      title: t('ภาพรวม', 'Overall'),
      rows: [
        str(t('รุ่น (คอยล์เย็น / คอยล์ร้อน)', 'Model (FCU / CDU)'), (s) => s.unitModel),
        num(t('ราคาพร้อมติดตั้ง (บาท)', 'Installed price (THB)'), (s) => s.priceInstalled, (n) => <b className="text-brand">฿{nf(n)}</b>),
        num(t('ความสามารถทำความเย็น (BTU/hr)', 'Cooling capacity (BTU/hr)'), (s) => s.nominalCoolingBtu),
        num(t('ปริมาณลม (CFM)', 'Nominal air flow (CFM)'), (s) => s.nominalAirFlowCfm),
        str(t('ระบบไฟฟ้า (V/Ph/Hz)', 'Power source (V/Ph/Hz)'), (s) => s.powerSourceOverallVPhHz),
        num(t('กำลังไฟ (W)', 'Power input (W)'), (s) => s.powerInputW),
        num('SEER', (s) => s.seer, (n) => n.toFixed(2)),
        num(t('ฉลากประหยัดไฟ', 'Energy label'), (s) => s.energyLabelStars, (n) => <EnergyLabel stars={n} />),
        num(t('ความสามารถทำความเย็น (W)', 'Matching cooling capacity (W)'), (s) => s.matchingCoolingCapacityW),
        num('COP', (s) => s.cop, (n) => n.toFixed(2)),
        num('IPLV', (s) => s.iplv),
        num(t('กระแสไฟรวม (A)', 'Total running amp (A)'), (s) => s.totalRunningAmpA),
        { label: t('มาตรฐาน มอก.', 'TIS standard'), render: (s) => (s.tisStandardNo ? <TisBadge value={s.tisStandardNo} /> : '—'), has: (s) => !!s.tisStandardNo },
      ],
    },
    {
      title: t('คอยล์เย็น (Fan Coil Unit)', 'Fan coil unit (indoor)'),
      rows: [
        str(t('ระบบไฟฟ้า (V/Ph/Hz)', 'Power source (V/Ph/Hz)'), (s) => s.powerSourceVPhHz),
        str(t('ชนิดคอยล์เย็น', 'Coil type'), (s) => s.indoorCoilType),
        str(t('ชนิดพัดลม', 'Fan type'), (s) => s.indoorFanType),
        num(t('จำนวนพัดลม', 'Fan quantity'), (s) => s.indoorFanQty),
        str(t('ชนิดมอเตอร์พัดลม', 'Fan motor type'), (s) => s.indoorMotorType),
        num(t('กำลังมอเตอร์พัดลม (W)', 'Fan motor output (W)'), (s) => s.indoorFanPowerOutputW),
        str(t('ขนาด กว้าง×สูง×ลึก (มม.)', 'Dimensions W×H×D (mm)'), (s) => s.indoorDimensionMm),
        num(t('น้ำหนัก (กก.)', 'Weight (kg)'), (s) => s.indoorWeightKg),
      ],
    },
    {
      title: t('คอยล์ร้อน (Condensing Unit)', 'Condensing unit (outdoor)'),
      rows: [
        str(t('ระบบไฟฟ้า (V/Ph/Hz)', 'Power source (V/Ph/Hz)'), (s) => s.outdoorPowerSourceVPhHz),
        str(t('ชนิดคอมเพรสเซอร์', 'Compressor type'), (s) => s.compressorType),
        num(t('กำลังไฟคอมเพรสเซอร์ (W)', 'Compressor power input (W)'), (s) => s.compressorPowerInputW),
        str(t('ชนิดแผงคอยล์ร้อน', 'Condenser coil type'), (s) => s.condenserCoilType),
        str(t('ชนิดพัดลม', 'Fan type'), (s) => s.outdoorFanType),
        num(t('จำนวนพัดลม', 'Fan quantity'), (s) => s.outdoorFanQty),
        str(t('ชนิดมอเตอร์พัดลม', 'Fan motor type'), (s) => s.outdoorMotorType),
        num(t('กำลังมอเตอร์พัดลม (W)', 'Fan motor output (W)'), (s) => s.outdoorFanPowerOutputW),
        num(t('พิกัดกระแส RLA (A)', 'RLA (A)'), (s) => s.outdoorFanRlaAmp),
        str(t('ขนาด กว้าง×สูง×ลึก (มม.)', 'Dimensions W×H×D (mm)'), (s) => s.outdoorDimensionMm),
        num(t('น้ำหนัก (กก.)', 'Weight (kg)'), (s) => s.outdoorWeightKg),
        num(t('น้ำหนักขนส่ง (กก.)', 'Shipping weight (kg)'), (s) => s.shippingWeightKg),
      ],
    },
    {
      title: t('น้ำยาทำความเย็น', 'Refrigerant'),
      rows: [
        str(t('สารทำความเย็น', 'Refrigerant'), (s) => s.refrigerant),
        str(t('อุปกรณ์ควบคุมน้ำยา', 'Metering device'), (s) => s.meteringDevice),
        num(t('จำนวนวงจรน้ำยา', 'Refrigerant circuits'), (s) => s.refrigerantCircuits),
        num(t('ปริมาณน้ำยา (กก.)', 'Refrigerant charge (kg)'), (s) => s.refrigerantChargeKg),
      ],
    },
    {
      title: t('ท่อ', 'Piping'),
      rows: [
        {
          label: t('ท่อแก๊ส / ท่อน้ำยา / ท่อน้ำทิ้ง (นิ้ว)', 'Suction / liquid / drain (in)'),
          render: (s) => `${s.connectionSuctionIn || '—'} / ${s.connectionLiquidIn || '—'} / ${s.connectionDrainIn || '—'}`,
          has: (s) => !!(s.connectionSuctionIn || s.connectionLiquidIn || s.connectionDrainIn),
        },
        str(t('ท่อน้ำเข้า-ออก (นิ้ว)', 'Water in/out (in)'), (s) => s.connectionWaterInOut),
        str(t('อัตราการไหลของน้ำ', 'Water flow rate'), (s) => s.waterFlowRate),
        num(t('แรงดันตกฝั่งน้ำ (kPa)', 'Water pressure drop (kPa)'), (s) => s.waterPressureDropKpa),
        num(t('จำนวนคอยล์เย็นสูงสุด', 'Max. indoor units'), (s) => s.maxIndoorUnits),
      ],
    },
  ]
}

export function SpecTable({ specs, lang, title, note }: { specs: PublicSpec[]; lang: 'th' | 'en'; title: string; note: string }) {
  const en = lang === 'en'
  const [selected, setSelected] = useState<number | null>(null) // BTU
  const [expanded, setExpanded] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)

  const all = sections(en).map((sec) => ({ ...sec, rows: sec.rows.filter((r) => specs.some(r.has)) })).filter((sec) => sec.rows.length)
  const visible = expanded ? all : all.slice(0, 1)
  const sizes = [...new Set(specs.map((s) => s.btu))]

  // Centre the chosen size's column inside the table's own horizontal scroller
  // (scrollLeft only — scrollIntoView would also jump the page vertically).
  useEffect(() => {
    if (selected == null || !scroller.current) return
    const box = scroller.current
    const cell = box.querySelector<HTMLElement>(`[data-btu="${selected}"]`)
    if (!cell) return
    // centre within the part of the table not covered by the sticky label column
    const sticky = box.querySelector<HTMLElement>('thead th')?.offsetWidth ?? 0
    const b = box.getBoundingClientRect(), c = cell.getBoundingClientRect()
    const target = b.left + sticky + (b.width - sticky) / 2
    box.scrollTo({ left: box.scrollLeft + (c.left + c.width / 2) - target, behavior: 'smooth' })
  }, [selected, expanded])

  function pick(btu: number) {
    const next = selected === btu ? null : btu
    setSelected(next)
    // pre-fill the quote form's BTU select on the same page
    const sel = document.querySelector<HTMLSelectElement>('#quote select[name=btu]')
    if (sel && next != null && [...sel.options].some((o) => o.value === String(next))) sel.value = String(next)
  }

  if (!specs.length) return null
  const on = (s: PublicSpec) => s.btu === selected
  // Some sizes come with two condensing units (1-phase / 3-phase): label the columns.
  const dupSizes = new Set(specs.map((s) => s.btu).filter((b, i, a) => a.indexOf(b) !== i))
  const phase = (s: PublicSpec) => {
    if (!dupSizes.has(s.btu)) return ''
    const ph = (s.outdoorPowerSourceVPhHz || s.powerSourceOverallVPhHz || s.powerSourceVPhHz).split('/')[1]
    return ph === '1' ? (en ? 'Single-phase' : 'ไฟ 1 เฟส') : ph === '3' ? (en ? 'Three-phase' : 'ไฟ 3 เฟส') : s.unitModel.split('/').pop()?.trim() ?? ''
  }
  let zebra = 0

  return (
    <section className="mt-14" aria-labelledby="spec-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="spec-title" className="text-2xl font-bold text-heading">{title}</h2>
        <p className="text-sm text-muted">{en ? 'Tap a size to compare' : 'กดเลือกขนาดเพื่อดูสเปก'}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={en ? 'Sizes' : 'ขนาด'}>
        {sizes.map((b) => (
          <button key={b} type="button" onClick={() => pick(b)} aria-pressed={selected === b}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${selected === b ? 'border-brand bg-brand text-white shadow-md' : 'border-rule bg-card text-ink hover:border-brand hover:text-brand'}`}>
            {nf(b)} BTU
          </button>
        ))}
      </div>

      <div ref={scroller} className="isolate mt-4 overflow-x-auto rounded-2xl border border-rule bg-card">
        <table className="w-full text-sm" style={{ fontVariantNumeric: 'tabular-nums' }}>
          <thead>
            <tr className="border-b border-rule">
              <th scope="col" className="sticky left-0 z-20 w-[124px] min-w-[124px] bg-surface px-3 py-3 text-left text-xs font-semibold text-muted md:w-auto md:min-w-[230px] md:px-4 md:text-sm">{en ? 'Size' : 'ขนาด'}</th>
              {specs.map((s) => (
                <th key={s.id} scope="col" data-btu={s.btu}
                  className={`min-w-[150px] px-3 py-3 text-center font-bold transition-colors ${on(s) ? 'bg-brand text-white' : 'bg-surface text-heading'}`}>
                  <button type="button" onClick={() => pick(s.btu)} className="w-full">
                    {nf(s.btu)} BTU
                    {phase(s) && <span className={`mt-0.5 block text-[11px] font-medium ${on(s) ? 'text-white/85' : 'text-muted'}`}>{phase(s)}</span>}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((sec) => (
              <Fragment key={sec.title}>
                {expanded && (
                  <tr className="bg-brand-soft">
                    <th scope="rowgroup" className="sticky left-0 z-10 bg-brand-soft px-4 py-2 text-left text-xs font-bold uppercase tracking-wide text-brand">{sec.title}</th>
                    <td colSpan={specs.length} className="bg-brand-soft" />
                  </tr>
                )}
                {sec.rows.map((row) => {
                  const bg = zebra++ % 2 ? 'bg-surface' : 'bg-card'
                  return (
                    <tr key={sec.title + row.label} className={bg}>
                      <th scope="row" className={`sticky left-0 z-10 border-r border-rule px-3 py-2.5 text-left text-xs font-medium text-muted md:px-4 md:text-sm ${bg}`}>{row.label}</th>
                      {specs.map((s) => (
                        <td key={s.id} data-btu={s.btu}
                          className={`max-w-[200px] px-3 py-2.5 text-center text-[13px] transition-colors ${on(s) ? 'bg-brand-soft font-semibold text-heading' : 'text-ink'}`}>
                          {row.render(s)}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">{note}</p>
        {all.length > 1 && (
          <button type="button" onClick={() => setExpanded((e) => !e)} aria-expanded={expanded}
            className="btn btn-ghost !py-2 text-sm">
            {expanded ? (en ? 'Show less ▴' : 'ย่อสเปก ▴') : (en ? `Full specifications (${all.reduce((n, s) => n + s.rows.length, 0)} items) ▾` : `ดูสเปกเต็ม (${all.reduce((n, s) => n + s.rows.length, 0)} รายการ) ▾`)}
          </button>
        )}
      </div>
    </section>
  )
}
