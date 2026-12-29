// Portfolio migrated from the old Wix blog (airgoprotech.com/blog, category
// "ผลงานการติดตั้ง" — 12 posts, 57 photos). Facts (brands, BTU, unit counts,
// locations) are taken from each post; photos were downloaded from Wix in full
// and stored as public/projects/<photo prefix>-<n>.webp. Order = newest first.
import type { Sector } from '../generated/prisma/enums'

type P = {
  slug: string; title: string; titleEn: string; client: string; sector: Sector; brandName: string
  unitType: string; units: number | null; summary: string; summaryEn: string; images: string[]; wixPath: string
  yearBe?: number // Buddhist era; leave out when unknown
  sortOrder?: number // default: position in this list; negative = before the Wix projects
}

const photos = (prefix: string, count: number) => Array.from({ length: count }, (_, i) => `/projects/${prefix}-${i + 1}.webp`)

export const projects: P[] = [
  {
    slug: 'nesdc', title: 'สำนักงานสภาพัฒนาการเศรษฐกิจและสังคมแห่งชาติ (สภาพัฒน์ฯ)', titleEn: 'Office of the NESDC',
    client: 'สำนักงานสภาพัฒนาการเศรษฐกิจและสังคมแห่งชาติ', sector: 'GOVERNMENT', brandName: '', unitType: 'VRV', units: 160,
    summary: 'รื้อถอนและติดตั้งใหม่เป็นระบบ VRV อาคาร 1 และอาคาร 5 จำนวน 160 เครื่อง',
    summaryEn: 'Removed and reinstalled 160 units as VRV systems in Buildings 1 and 5.',
    images: photos('nesdc', 7), wixPath: '/post/ม-ธรรมศาสตร์-และสภาพัฒน์ฯ-1',
  },
  {
    slug: 'thammasat-rangsit', title: 'มหาวิทยาลัยธรรมศาสตร์ ศูนย์รังสิต', titleEn: 'Thammasat University, Rangsit Campus',
    client: 'มหาวิทยาลัยธรรมศาสตร์', sector: 'GOVERNMENT', brandName: '', unitType: 'FCU 140 · AHU 10', units: 150,
    summary: 'อาคารสังคมศาสตร์ (SC) ติดตั้ง FCU (Fan Coil Unit) 140 ชุด กระจายความเย็นทั่วห้องเรียน และ AHU (Air Handling Unit) 10 ชุด ควบคุมคุณภาพอากาศและอุณหภูมิในพื้นที่ขนาดใหญ่',
    summaryEn: 'Social Science (SC) building: 140 fan coil units for the classrooms and 10 air handling units for large areas.',
    images: photos('thammasat', 6), wixPath: '/post/ม-ธรรมศาสตร์-และสภาพัฒน์ฯ',
  },
  {
    slug: 'swu-ongkharak', title: 'มหาวิทยาลัยศรีนครินทรวิโรฒ องครักษ์', titleEn: 'Srinakharinwirot University, Ongkharak',
    client: 'มศว องครักษ์ จ.นครนายก', sector: 'GOVERNMENT', brandName: 'LG', unitType: 'Inverter', units: 118,
    summary: 'จำหน่ายและติดตั้งแอร์ LG Inverter จำนวน 118 เครื่อง ประหยัดพลังงานและควบคุมอุณหภูมิได้แม่นยำ เพื่อบรรยากาศการเรียนรู้ที่ดี',
    summaryEn: 'Supplied and installed 118 LG Inverter air conditioners, Ongkharak campus (Nakhon Nayok).',
    images: photos('swu-ongkharak', 3), wixPath: '/post/__มศว',
  },
  {
    slug: 'siriraj-hospital', title: 'โรงพยาบาลศิริราช', titleEn: 'Siriraj Hospital',
    client: 'โรงพยาบาลศิริราช', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'Sky Air แบบแขวน', units: 229,
    summary: 'ลูกค้าที่กลับมาใช้บริการอีกครั้ง ติดตั้งแอร์ Daikin Sky Air แบบแขวน จำนวน 229 เครื่อง เพื่อผู้ป่วยและบุคลากร ดีไซน์ทันสมัย ประหยัดพลังงาน เสียงเงียบ',
    summaryEn: 'A returning client: 229 Daikin Sky Air ceiling-suspended units for patients and staff.',
    images: photos('siriraj-hospital', 4), wixPath: '/post/โรงพยาบาลศิริราช',
  },
  {
    slug: 'nacc-office', title: 'สำนักงาน ป.ป.ช.', titleEn: 'Office of the NACC',
    client: 'สำนักงานคณะกรรมการป้องกันและปราบปรามการทุจริตแห่งชาติ', sector: 'GOVERNMENT', brandName: '', unitType: 'ปรับปรุงระบบ', units: null,
    summary: 'ปรับปรุงระบบปรับอากาศห้องผู้บริหาร อาคาร 1 ชั้น 3–4',
    summaryEn: 'Renovation of the air-conditioning in the executive suite, Building 1, floors 3–4.',
    images: photos('nacc-office', 7), wixPath: '/post/สำนักงาน-ป-ป-ช',
  },
  {
    slug: 'royal-thai-police-pathumwan', title: 'สำนักงานตำรวจแห่งชาติ ปทุมวัน', titleEn: 'Royal Thai Police, Pathum Wan',
    client: 'สำนักงานตำรวจแห่งชาติ', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: 'ตู้ตั้งพื้น 62,000 BTU', units: 8,
    summary: 'ติดตั้งแอร์ Tasaki แบบตู้ตั้งพื้น ขนาด 62,000 BTU จำนวน 8 เครื่อง เหมาะกับพื้นที่ขนาดใหญ่',
    summaryEn: 'Eight 62,000 BTU Tasaki floor-standing units for large areas.',
    images: photos('royal-thai-police-pathumwan', 4), wixPath: '/post/สำนักงานตำรวจแห่งชาติ-ปทุมวัน',
  },
  {
    slug: 'police-logistics-office', title: 'สำนักงานส่งกำลังบำรุง สำนักงานตำรวจแห่งชาติ', titleEn: 'Logistics Office, Royal Thai Police',
    client: 'กองพลาธิการ สำนักงานส่งกำลังบำรุง', sector: 'GOVERNMENT', brandName: 'LG', unitType: 'Inverter ฝังฝ้า/แขวน 13,000–48,000 BTU', units: 44,
    summary: 'ติดตั้งแอร์ LG Inverter แบบฝังฝ้าและแบบแขวน ขนาด 13,000–48,000 BTU จำนวน 44 เครื่อง ให้กองพลาธิการ สำนักงานส่งกำลังบำรุง',
    summaryEn: '44 LG Inverter cassette and ceiling units, 13,000–48,000 BTU, for the Quartermaster Division.',
    images: photos('police-logistics-office', 4), wixPath: '/post/โรงเรียนสตรีวิทยา',
  },
  {
    slug: 'police-meeting-room', title: 'ห้องประชุม สกบ. สำนักงานตำรวจแห่งชาติ', titleEn: 'Meeting Room, Royal Thai Police Logistics',
    client: 'สำนักงานส่งกำลังบำรุง สำนักงานตำรวจแห่งชาติ', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: 'AHU VRF 150,000 BTU', units: 2,
    summary: 'จำหน่ายและติดตั้ง Tasaki AHU VRF ขนาด 150,000 BTU จำนวน 2 ชุด ปรับปรุงห้องประชุม 1 ชั้น 4 อาคาร 1 ประหยัดพลังงานและควบคุมอุณหภูมิได้แม่นยำ',
    summaryEn: 'Two 150,000 BTU Tasaki AHU VRF units to renovate Meeting Room 1, floor 4, Building 1.',
    images: photos('police-meeting-room', 4), wixPath: '/post/ห้องประชุม-สกบ-สำนักงานตำรวจ',
  },
  {
    slug: 'state-railway-of-thailand', title: 'การรถไฟแห่งประเทศไทย', titleEn: 'State Railway of Thailand',
    client: 'การรถไฟแห่งประเทศไทย', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: 'แบบแขวน 13,000–60,000 BTU', units: 213, yearBe: 2566,
    summary: 'ติดตั้งแอร์ Tasaki แบบแขวน ขนาด 13,000–60,000 BTU จำนวน 213 เครื่อง ในสถานีทั่วประเทศ (ปี 2566)',
    summaryEn: '213 Tasaki ceiling-suspended units, 13,000–60,000 BTU, at stations nationwide (2023).',
    images: photos('state-railway-of-thailand', 4), wixPath: '/post/การรถไฟแห่งประเทศไทย',
  },
  {
    slug: 'aerothai', title: 'บริษัท วิทยุการบินแห่งประเทศไทย จำกัด', titleEn: 'Aeronautical Radio of Thailand (AEROTHAI)',
    client: 'วิทยุการบินแห่งประเทศไทย', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'แบบแขวนและติดผนัง', units: 5,
    summary: 'ติดตั้งแอร์ Daikin แบบแขวนและแบบติดผนัง จำนวน 5 เครื่อง',
    summaryEn: 'Five Daikin ceiling-suspended and wall-mounted units.',
    images: photos('aerothai', 4), wixPath: '/post/บริษัท-วิทยุการบินแห่งประเทศไทย-จำกัด',
  },
  {
    slug: 'nakhon-chai-si-residence', title: 'บ้านพักอาศัย นครชัยศรี', titleEn: 'Private Residence, Nakhon Chai Si',
    client: 'บ้านพักอาศัย', sector: 'RESIDENTIAL', brandName: 'Daikin', unitType: 'Inverter', units: 27,
    summary: 'ติดตั้งแอร์ Daikin Inverter แบบติดผนัง จำนวน 27 เครื่อง',
    summaryEn: '27 Daikin Inverter split-type units.',
    images: photos('nakhon-chai-si-residence', 4), wixPath: '/post/บ้านนครชัยศรี',
  },
  {
    slug: 'nak-niwat-14-residence', title: 'บ้านพักอาศัย นาคนิวาส 14', titleEn: 'Private Residence, Nak Niwat 14',
    client: 'บ้านพักอาศัย', sector: 'RESIDENTIAL', brandName: 'Daikin', unitType: 'VRV', units: null,
    summary: 'ออกแบบและติดตั้งระบบ Daikin VRV ให้เข้ากับดีไซน์บ้าน ร่วมกับทรงยุทธการโยธา (ผู้รับเหมา) และ Keen Design (ผู้ออกแบบ)',
    summaryEn: 'Designed and installed a Daikin VRV system to suit the house, with builder Songyut Kanyotha and Keen Design.',
    images: photos('nak-niwat-14-residence', 6), wixPath: '/post/บ้านนาคนิวาส-14',
  },
  // Added 2026-12-13 from the company's LINE albums (photos banded with scripts/brand-photos.ts).
  // Brand and unit type come from the album names and photos; unknown unit counts stay null.
  {
    slug: 'mwa-181-units', title: 'การประปานครหลวง (181 ชุด)', titleEn: 'Metropolitan Waterworks Authority (181 units)',
    client: 'การประปานครหลวง', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: 'แบบแขวน', units: 181,
    summary: 'ติดตั้งแอร์ Tasaki แบบแขวน จำนวน 181 ชุด',
    summaryEn: '181 Tasaki ceiling-suspended units.',
    images: photos('mwa-181-units', 3), wixPath: '', sortOrder: -3,
  },
  {
    slug: 'chonburi-hospital', title: 'โรงพยาบาลชลบุรี', titleEn: 'Chonburi Hospital',
    client: 'โรงพยาบาลชลบุรี', sector: 'GOVERNMENT', brandName: 'Midea', unitType: 'แบบแขวนและฝังฝ้า', units: 93,
    summary: 'ติดตั้งแอร์ Midea แบบแขวนและฝังฝ้า จำนวน 93 เครื่อง',
    summaryEn: '93 Midea ceiling-suspended and cassette units.',
    images: photos('chonburi-hospital', 4), wixPath: '', sortOrder: -2,
  },
  {
    slug: 'princess-galyani-music-institute', title: 'สถาบันดนตรีกัลยาณิวัฒนา', titleEn: 'Princess Galyani Vadhana Institute of Music',
    client: 'สถาบันดนตรีกัลยาณิวัฒนา', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'AHU', units: null,
    summary: 'ติดตั้งระบบปรับอากาศ Daikin พร้อมเครื่องส่งลมเย็น (AHU)',
    summaryEn: 'A Daikin air-conditioning system with an air handling unit (AHU).',
    images: photos('princess-galyani-music-institute', 6), wixPath: '', sortOrder: -1,
  },
  {
    slug: 'dairy-farming-promotion-organization', title: 'องค์การส่งเสริมกิจการโคนมแห่งประเทศไทย (อ.ส.ค.)', titleEn: 'Dairy Farming Promotion Organization of Thailand',
    client: 'องค์การส่งเสริมกิจการโคนมแห่งประเทศไทย', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'แบบฝังฝ้า', units: null,
    summary: 'ติดตั้งแอร์ Daikin แบบฝังฝ้า สำหรับห้องประชุมและพื้นที่สำนักงาน',
    summaryEn: 'Daikin cassette units for meeting rooms and office areas.',
    images: photos('dairy-farming-promotion-organization', 7), wixPath: '',
  },
  {
    slug: 'police-logistics-club', title: 'ห้องสโมสร สกบ. สำนักงานตำรวจแห่งชาติ', titleEn: 'Clubhouse, Royal Thai Police Logistics',
    client: 'สำนักงานส่งกำลังบำรุง สำนักงานตำรวจแห่งชาติ', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: 'ซ่อนในฝ้า (Duct) 30,000 BTU', units: 16,
    summary: 'ติดตั้งแอร์ Tasaki แบบซ่อนในฝ้า (Duct) ขนาด 30,000 BTU จำนวน 16 ชุด ห้องสโมสรชั้น 1',
    summaryEn: 'Sixteen 30,000 BTU Tasaki ducted units for the ground-floor clubhouse.',
    images: photos('police-logistics-club', 5), wixPath: '',
  },
  {
    slug: 'mwa-office', title: 'การประปานครหลวง (พื้นที่สำนักงาน)', titleEn: 'Metropolitan Waterworks Authority (office areas)',
    client: 'การประปานครหลวง', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: 'แบบแขวน', units: null,
    summary: 'ติดตั้งแอร์ Tasaki แบบแขวน สำหรับพื้นที่สำนักงาน',
    summaryEn: 'Tasaki ceiling-suspended units for office areas.',
    images: photos('mwa-office', 5), wixPath: '',
  },
  {
    slug: 'satriwitthaya-school', title: 'โรงเรียนสตรีวิทยา', titleEn: 'Satriwitthaya School',
    client: 'โรงเรียนสตรีวิทยา', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'แบบแขวน', units: null,
    summary: 'ติดตั้งแอร์ Daikin แบบแขวน สำหรับห้องเรียนและห้องสมุด',
    summaryEn: 'Daikin ceiling-suspended units for classrooms and the library.',
    images: photos('satriwitthaya-school', 5), wixPath: '',
  },
  {
    slug: 'elitegroup', title: 'ELITEGROUP', titleEn: 'ELITEGROUP',
    client: 'ELITEGROUP', sector: 'PRIVATE', brandName: 'Daikin', unitType: 'ตู้ตั้งพื้น', units: null,
    summary: 'ติดตั้งแอร์ตู้ตั้งพื้น Daikin ภายในโรงงาน',
    summaryEn: 'Daikin floor-standing units inside a factory.',
    images: photos('elitegroup', 5), wixPath: '',
  },
  {
    slug: 'nusara', title: 'ร้านนุสรา', titleEn: 'Nusara',
    client: 'ร้านนุสรา', sector: 'PRIVATE', brandName: 'Tasaki', unitType: 'AHU 75,000 BTU', units: null,
    summary: 'ติดตั้งเครื่องส่งลมเย็น (AHU) Tasaki ขนาด 75,000 BTU',
    summaryEn: 'A 75,000 BTU Tasaki air handling unit (AHU).',
    images: photos('nusara', 5), wixPath: '',
  },
  {
    slug: 'noble-house-thonglor-25', title: 'Noble House ทองหล่อ 25', titleEn: 'Noble House, Thonglor 25',
    client: 'Noble House ทองหล่อ 25', sector: 'RESIDENTIAL', brandName: 'Daikin', unitType: 'VRV + Split Type', units: null,
    summary: 'ติดตั้งระบบ Daikin VRV และแอร์แยกส่วน (Split Type)',
    summaryEn: 'A Daikin VRV system with split-type units.',
    images: photos('noble-house-thonglor-25', 5), wixPath: '',
  },
]
