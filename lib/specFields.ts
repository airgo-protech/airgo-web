// Every editable catalog field of ProductSpec, in catalog order, for the admin
// spec editor (the public table's rows live in components/specRows.tsx).
export type SpecFieldKind = 'int' | 'float' | 'str'
export type SpecField = { key: string; label: string; kind: SpecFieldKind; hint?: string }

export const SPEC_GROUPS: { title: string; fields: SpecField[] }[] = [
  {
    title: 'ภาพรวม',
    fields: [
      { key: 'nominalCoolingBtu', label: 'ความเย็นจริง (BTU/hr)', kind: 'int' },
      { key: 'nominalAirFlowCfm', label: 'ปริมาณลม (CFM)', kind: 'int' },
      { key: 'powerSourceOverallVPhHz', label: 'ระบบไฟรวม (V/Ph/Hz)', kind: 'str', hint: '380/3/50' },
      { key: 'powerInputW', label: 'กำลังไฟ (W)', kind: 'int' },
      { key: 'seer', label: 'SEER', kind: 'float' },
      { key: 'energyLabelStars', label: 'ฉลากเบอร์ 5 (ดาว 0–5)', kind: 'int', hint: '0 = เบอร์ 5 ไม่มีดาว' },
      { key: 'matchingCoolingCapacityW', label: 'ความเย็น (W)', kind: 'int' },
      { key: 'cop', label: 'COP', kind: 'float' },
      { key: 'iplv', label: 'IPLV', kind: 'float' },
      { key: 'totalRunningAmpA', label: 'กระแสรวม (A)', kind: 'float' },
      { key: 'tisStandardNo', label: 'มาตรฐาน มอก.', kind: 'str', hint: 'TIS. NO. 1155-2557 / NO. 2134-2565' },
    ],
  },
  {
    title: 'คอยล์เย็น (FCU)',
    fields: [
      { key: 'powerSourceVPhHz', label: 'ระบบไฟ (V/Ph/Hz)', kind: 'str', hint: '220/1/50' },
      { key: 'indoorCoilType', label: 'ชนิดคอยล์', kind: 'str' },
      { key: 'indoorFanType', label: 'ชนิดพัดลม', kind: 'str' },
      { key: 'indoorFanQty', label: 'จำนวนพัดลม', kind: 'int' },
      { key: 'indoorMotorType', label: 'ชนิดมอเตอร์', kind: 'str' },
      { key: 'indoorFanPowerOutputW', label: 'กำลังมอเตอร์ (W)', kind: 'int' },
      { key: 'indoorDimensionMm', label: 'ขนาด W×H×D (มม.)', kind: 'str', hint: '805 x 285 x 194' },
      { key: 'indoorWeightKg', label: 'น้ำหนัก (กก.)', kind: 'float' },
      { key: 'indoorSoundDb', label: 'ระดับเสียง dB(A)', kind: 'str', hint: '36 / 32 / 27 / 19' },
    ],
  },
  {
    title: 'คอยล์ร้อน (CDU)',
    fields: [
      { key: 'outdoorPowerSourceVPhHz', label: 'ระบบไฟ (V/Ph/Hz)', kind: 'str', hint: '220/1/50' },
      { key: 'compressorType', label: 'ชนิดคอมเพรสเซอร์', kind: 'str' },
      { key: 'compressorPowerInputW', label: 'กำลังไฟคอมเพรสเซอร์ (W)', kind: 'int' },
      { key: 'condenserCoilType', label: 'ชนิดคอยล์ร้อน', kind: 'str' },
      { key: 'outdoorFanType', label: 'ชนิดพัดลม', kind: 'str' },
      { key: 'outdoorFanQty', label: 'จำนวนพัดลม', kind: 'int' },
      { key: 'outdoorMotorType', label: 'ชนิดมอเตอร์', kind: 'str' },
      { key: 'outdoorFanPowerOutputW', label: 'กำลังมอเตอร์ (W)', kind: 'int' },
      { key: 'outdoorFanRlaAmp', label: 'RLA (A)', kind: 'float' },
      { key: 'outdoorDimensionMm', label: 'ขนาด W×H×D (มม.)', kind: 'str' },
      { key: 'outdoorWeightKg', label: 'น้ำหนัก (กก.)', kind: 'float' },
      { key: 'shippingWeightKg', label: 'น้ำหนักขนส่ง (กก.)', kind: 'float' },
      { key: 'outdoorSoundDb', label: 'ระดับเสียง dB(A)', kind: 'str', hint: '49 / 44 / 40' },
    ],
  },
  {
    title: 'น้ำยา',
    fields: [
      { key: 'refrigerant', label: 'สารทำความเย็น', kind: 'str', hint: 'R-32' },
      { key: 'meteringDevice', label: 'อุปกรณ์ควบคุมน้ำยา', kind: 'str' },
      { key: 'refrigerantCircuits', label: 'จำนวนวงจรน้ำยา', kind: 'int' },
      { key: 'refrigerantChargeKg', label: 'ปริมาณน้ำยา (กก.)', kind: 'float' },
    ],
  },
  {
    title: 'ท่อ',
    fields: [
      { key: 'connectionSuctionIn', label: 'ท่อแก๊ส (นิ้ว)', kind: 'str', hint: '3/8' },
      { key: 'connectionLiquidIn', label: 'ท่อน้ำยา (นิ้ว)', kind: 'str', hint: '1/4' },
      { key: 'connectionDrainIn', label: 'ท่อน้ำทิ้ง (นิ้ว)', kind: 'str', hint: '3/4' },
      { key: 'connectionWaterInOut', label: 'ท่อน้ำเข้า-ออก', kind: 'str' },
      { key: 'waterFlowRate', label: 'อัตราการไหลของน้ำ', kind: 'str' },
      { key: 'waterPressureDropKpa', label: 'แรงดันตกฝั่งน้ำ (kPa)', kind: 'float' },
      { key: 'maxIndoorUnits', label: 'คอยล์เย็นสูงสุด', kind: 'int' },
      { key: 'maxPipeLengthM', label: 'ระยะเดินท่อสูงสุด (ม.)', kind: 'int' },
      { key: 'maxHeightDiffM', label: 'ความต่างระดับสูงสุด (ม.)', kind: 'int' },
      { key: 'chargelessPipeLengthM', label: 'เดินท่อได้โดยไม่เติมน้ำยา (ม.)', kind: 'float' },
    ],
  },
]

export const SPEC_FIELDS = SPEC_GROUPS.flatMap((g) => g.fields)

/** Parse one submitted value into the column's type ('' → null / ''). */
export function parseSpecValue(kind: SpecFieldKind, raw: string): string | number | null {
  const v = raw.trim()
  if (kind === 'str') return v.slice(0, 200)
  if (!v) return null
  const n = kind === 'int' ? parseInt(v.replace(/[,\s]/g, ''), 10) : parseFloat(v.replace(/[,\s]/g, ''))
  return Number.isFinite(n) ? n : null
}
