// Public spec row: pricePublic and priceFull are the only prices that may reach the browser. The
// server strips the internal ones (installed / unit-only / wholesale) before
// passing specs here.
export type PublicSpec = {
  id: string
  btu: number
  unitModel: string
  pricePublic: number | null
  priceFull: number | null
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
  indoorSoundDb: string
  outdoorSoundDb: string
  maxPipeLengthM: number | null
  maxHeightDiffM: number | null
  chargelessPipeLengthM: number | null
}

// value: plain comparable value (used by /compare to flag rows that differ)
export type SpecRow = { label: string; render: (s: PublicSpec) => React.ReactNode; has: (s: PublicSpec) => boolean; value: (s: PublicSpec) => string | number | null }
export type SpecSection = { title: string; rows: SpecRow[] }

export const nf = (n: number) => n.toLocaleString('en-US')
/** 1-phase / 3-phase, or the outdoor unit's code when the supply is not known. */
export function phaseLabel(s: PublicSpec, en: boolean) {
  const ph = (s.outdoorPowerSourceVPhHz || s.powerSourceOverallVPhHz || s.powerSourceVPhHz).split('/')[1]
  return ph === '1' ? (en ? 'Single-phase' : 'ไฟ 1 เฟส') : ph === '3' ? (en ? 'Three-phase' : 'ไฟ 3 เฟส') : s.unitModel.split('/').pop()?.trim() ?? ''
}
const TIS_CIRCLE = ['2134-2565', '1529-2561']

export function EnergyLabel({ stars }: { stars: number }) {
  const n = Math.max(0, Math.min(5, stars))
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/badges/energy-label-${n}.png`} alt={`ฉลากเบอร์ 5${n ? ` ${n} ดาว` : ''}`} className="mx-auto h-8 w-auto" />
}

export function TisBadge({ value }: { value: string }) {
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
export function specSections(en: boolean): SpecSection[] {
  const t = (th: string, e: string) => (en ? e : th)
  const str = (label: string, get: (s: PublicSpec) => string): SpecRow => ({ label, render: (s) => get(s) || '—', has: (s) => !!get(s), value: (s) => get(s) || null })
  const num = (label: string, get: (s: PublicSpec) => number | null, fmt: (n: number) => React.ReactNode = nf): SpecRow =>
    ({ label, render: (s) => { const v = get(s); return v == null ? '—' : fmt(v) }, has: (s) => get(s) != null, value: get })
  return [
    {
      title: t('ภาพรวม', 'Overall'),
      rows: [
        str(t('รุ่น (คอยล์เย็น / คอยล์ร้อน)', 'Model (FCU / CDU)'), (s) => s.unitModel),
        num(t('ราคาเต็ม (บาท)', 'Full price (THB)'), (s) => (s.pricePublic != null && s.priceFull != null && s.priceFull > s.pricePublic ? s.priceFull : null), (n) => <s className="text-muted">{nf(n)}</s>),
        num(t('ราคาขายปลีก (บาท)', 'Retail price (THB)'), (s) => s.pricePublic, (n) => <strong className="text-base text-brand">{nf(n)}</strong>),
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
        { label: t('มาตรฐาน มอก.', 'TIS standard'), render: (s) => (s.tisStandardNo ? <TisBadge value={s.tisStandardNo} /> : '—'), has: (s) => !!s.tisStandardNo, value: (s) => s.tisStandardNo || null },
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
        str(t('ระดับเสียง dB(A) (ลมแรง → เบา)', 'Sound level dB(A) (high → low)'), (s) => s.indoorSoundDb),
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
        str(t('ระดับเสียง dB(A)', 'Sound level dB(A)'), (s) => s.outdoorSoundDb),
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
          value: (s) => [s.connectionSuctionIn, s.connectionLiquidIn, s.connectionDrainIn].join('/'),
        },
        str(t('ท่อน้ำเข้า-ออก (นิ้ว)', 'Water in/out (in)'), (s) => s.connectionWaterInOut),
        str(t('อัตราการไหลของน้ำ', 'Water flow rate'), (s) => s.waterFlowRate),
        num(t('แรงดันตกฝั่งน้ำ (kPa)', 'Water pressure drop (kPa)'), (s) => s.waterPressureDropKpa),
        num(t('จำนวนคอยล์เย็นสูงสุด', 'Max. indoor units'), (s) => s.maxIndoorUnits),
        num(t('ระยะเดินท่อสูงสุด (ม.)', 'Max. piping length (m)'), (s) => s.maxPipeLengthM),
        num(t('ความต่างระดับสูงสุด (ม.)', 'Max. height difference (m)'), (s) => s.maxHeightDiffM),
        num(t('เดินท่อได้โดยไม่ต้องเติมน้ำยา (ม.)', 'Chargeless piping length (m)'), (s) => s.chargelessPipeLengthM),
      ],
    },
  ]
}
