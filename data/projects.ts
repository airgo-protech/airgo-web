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

// `cover` = number of the photo shown first
const photos = (prefix: string, count: number, cover = 1) =>
  Array.from({ length: count }, (_, i) => i + 1).sort((a, b) => Number(b === cover) - Number(a === cover)).map((n) => `/projects/${prefix}-${n}.webp`)

export const projects: P[] = [
  {
    slug: 'alix-bangkok-hotel', title: 'โรงแรม ALIX Bangkok', titleEn: 'ALIX Bangkok Hotel',
    client: 'ALIX Bangkok Hotel', sector: 'PRIVATE', brandName: 'Samsung', unitType: 'VRF 3 ระบบ', units: null, yearBe: 2569,
    summary: 'เปลี่ยนระบบ VRF เดิมเป็น Samsung ทั้งโรงแรม 6 ชั้น พร้อม Key Card และ Central Control เสร็จใน 45 วัน',
    summaryEn: 'Full VRF replacement with Samsung across a 6-floor hotel, with key card and central control, done in 45 days.',
    images: photos('alix-bangkok-hotel', 17, 4), wixPath: '', sortOrder: 0,
  },
  {
    slug: 'mwa-203-units', title: 'การประปานครหลวง (203 เครื่อง)', titleEn: 'Metropolitan Waterworks Authority (203 units)',
    client: 'การประปานครหลวง', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: 'แยกส่วน (Split Type)', units: 203, yearBe: 2569,
    summary: 'ติดตั้งแอร์ Tasaki จำนวน 203 เครื่อง ให้การประปานครหลวง',
    summaryEn: '203 Tasaki units installed for the Metropolitan Waterworks Authority.',
    images: photos('mwa-203-units', 9), wixPath: '', sortOrder: -18,
  },
  {
    slug: 'state-railway-246-units', title: 'การรถไฟแห่งประเทศไทย (246 เครื่อง)', titleEn: 'State Railway of Thailand (246 units)',
    client: 'การรถไฟแห่งประเทศไทย', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: '3 สัญญา', units: 246, yearBe: 2569,
    summary: 'ติดตั้งแอร์ Tasaki 3 สัญญา (173 + 59 + 14 ชุด) ตามสถานีและสำนักงานทั่วประเทศ',
    summaryEn: 'Tasaki units under three contracts (173 + 59 + 14) at stations and offices nationwide.',
    images: photos('state-railway-246-units', 10), wixPath: '', sortOrder: -17,
  },
  {
    slug: 'nacc-public-info-center', title: 'สำนักงาน ป.ป.ช. อาคารศูนย์บริการข้อมูลประชาชน', titleEn: 'Office of the NACC, Public Information Service Center Building',
    client: 'สำนักงานคณะกรรมการป้องกันและปราบปรามการทุจริตแห่งชาติ', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'VRV 2 ระบบ', units: null, yearBe: 2569,
    summary: 'ติดตั้งระบบ Daikin VRV 2 ระบบ ขนาดรวม 630,000 BTU/hr',
    summaryEn: 'Installation of two Daikin VRV systems, 630,000 BTU/hr in total.',
    images: photos('nacc-public-info-center', 18), wixPath: '', sortOrder: -16,
  },
  {
    slug: 'satri-setthabut-bamphen', title: 'โรงเรียนสตรีเศรษฐบุตรบำเพ็ญ', titleEn: 'Satri Setthabut Bamphen School',
    client: 'โรงเรียนสตรีเศรษฐบุตรบำเพ็ญ', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: 'แบบแขวน 36,000 BTU', units: 34, yearBe: 2569,
    summary: 'จัดซื้อพร้อมติดตั้งแอร์ Tasaki ขนาด 36,000 BTU จำนวน 34 เครื่อง',
    summaryEn: 'Supply and installation of 34 Tasaki ceiling-suspended units, 36,000 BTU.',
    images: photos('satri-setthabut-bamphen', 11), wixPath: '', sortOrder: -8,
  },
  {
    slug: 'kmutnb-dormitory', title: 'หอพักนักศึกษา มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ', titleEn: 'Student Dormitory, King Mongkut’s University of Technology North Bangkok',
    client: 'มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: 'ติดผนัง 18,000 BTU', units: 60, yearBe: 2569,
    summary: 'แอร์ Tasaki ขนาด 18,000 BTU จำนวน 60 เครื่อง สำหรับหอพักนักศึกษา',
    summaryEn: '60 Tasaki wall-mounted units, 18,000 BTU, for the student dormitory.',
    images: photos('kmutnb-dormitory', 8), wixPath: '', sortOrder: -14,
  },
  {
    slug: 'swu-dormitory', title: 'หอพักนิสิต มหาวิทยาลัยศรีนครินทรวิโรฒ องครักษ์', titleEn: 'Student Dormitories, Srinakharinwirot University, Ongkharak',
    client: 'ส่วนกิจการหอพักนิสิต มหาวิทยาลัยศรีนครินทรวิโรฒ องครักษ์', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'ตั้งพื้น/แขวน Inverter', units: 419, yearBe: 2569,
    summary: 'แอร์ Daikin Inverter แบบตั้งพื้น/แขวน ขนาด 18,000 / 24,000 / 36,000 BTU จำนวน 419 เครื่อง',
    summaryEn: '419 Daikin Inverter floor/ceiling units in 18,000, 24,000 and 36,000 BTU classes.',
    images: photos('swu-dormitory', 8), wixPath: '', sortOrder: -13,
  },
  {
    slug: 'mwa-285-units', title: 'การประปานครหลวง (285 เครื่อง)', titleEn: 'Metropolitan Waterworks Authority (285 units)',
    client: 'การประปานครหลวง', sector: 'GOVERNMENT', brandName: 'Tasaki', unitType: 'Inverter และ Fixed Speed', units: 285, yearBe: 2569,
    summary: 'โครงการซื้อเครื่องปรับอากาศ Tasaki ขนาดต่างๆ 12 รายการ จำนวน 285 เครื่อง ทั้ง Inverter และ Fixed Speed',
    summaryEn: '285 Tasaki air conditioners in 12 sizes and types, both inverter and fixed speed.',
    images: photos('mwa-285-units', 7), wixPath: '', sortOrder: -12,
  },
  {
    slug: 'pea-head-office', title: 'การไฟฟ้าส่วนภูมิภาค สำนักงานใหญ่ และคลังรังสิต', titleEn: 'Provincial Electricity Authority, Head Office and Rangsit Warehouse',
    client: 'การไฟฟ้าส่วนภูมิภาค สำนักงานใหญ่', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'แบบแขวน Inverter FHA', units: 200, yearBe: 2569,
    summary: 'ติดตั้งแอร์ Daikin Inverter แบบแขวน รุ่น FHA เบอร์ 5 ระดับ 5 ดาว จำนวน 200 ชุด ทดแทนเครื่องอายุเกิน 10 ปี',
    summaryEn: '200 Daikin Inverter FHA ceiling-suspended units (energy label No. 5, 5 stars), replacing units over 10 years old.',
    images: photos('pea-head-office', 14), wixPath: '', sortOrder: -11,
  },
  {
    slug: 'pea-northeast-3-korat', title: 'การไฟฟ้าส่วนภูมิภาค เขต 3 (ภาคตะวันออกเฉียงเหนือ) จังหวัดนครราชสีมา', titleEn: 'Provincial Electricity Authority, Northeast Area 3, Nakhon Ratchasima',
    client: 'การไฟฟ้าส่วนภูมิภาค เขต 3 (ภาคตะวันออกเฉียงเหนือ)', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'Split Type Inverter FHA', units: 581, yearBe: 2569,
    summary: 'ติดตั้งแอร์ Daikin Inverter รุ่น FHA 5 ดาว จำนวน 581 เครื่อง (ระยะที่ 1) ทดแทนเครื่องอายุเกิน 10 ปี',
    summaryEn: '581 Daikin Inverter FHA split-type units, 5-star rated (phase 1), replacing units over 10 years old.',
    images: photos('pea-northeast-3', 13), wixPath: '', sortOrder: -10,
  },
  {
    slug: 'swu-octa', title: 'อาคารบริการกลางหอพักนิสิต (OCTA) มศว องครักษ์', titleEn: 'OCTA Student Dormitory Service Building, Srinakharinwirot University, Ongkharak',
    client: 'มหาวิทยาลัยศรีนครินทรวิโรฒ องครักษ์', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'VRV · AHU 3 ชุด', units: null, yearBe: 2569,
    summary: 'ติดตั้งระบบ Daikin VRV คอยล์เย็นแบบ AHU ขนาด 305,000 BTU จำนวน 3 ชุด ต่อระบบท่อลม',
    summaryEn: 'A Daikin VRV system with three 305,000 BTU air handling units (AHU) connected to ductwork.',
    images: photos('swu-octa', 20), wixPath: '', sortOrder: -9,
  },
  {
    slug: 'pea-central-1-ayutthaya', title: 'การไฟฟ้าส่วนภูมิภาค เขต 1 (ภาคกลาง) จังหวัดพระนครศรีอยุธยา', titleEn: 'Provincial Electricity Authority, Central Area 1, Ayutthaya',
    client: 'การไฟฟ้าส่วนภูมิภาค เขต 1 (ภาคกลาง)', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'Split Type Inverter FHA', units: 587, yearBe: 2569,
    summary: 'ติดตั้งแอร์ Daikin Inverter รุ่น FHA 5 ดาว จำนวน 587 เครื่อง (ระยะที่ 1) ทดแทนเครื่องอายุเกิน 10 ปี',
    summaryEn: '587 Daikin Inverter FHA split-type units, 5-star rated (phase 1), replacing units over 10 years old.',
    images: photos('pea-central-1', 6), wixPath: '', sortOrder: -15,
  },
  {
    slug: 'ku-mechanical-engineering', title: 'ภาควิชาวิศวกรรมเครื่องกล คณะวิศวกรรมศาสตร์ ม.เกษตรศาสตร์ บางเขน', titleEn: 'Mechanical Engineering Department, Kasetsart University, Bang Khen',
    client: 'มหาวิทยาลัยเกษตรศาสตร์ บางเขน', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'VRV IV S', units: null, yearBe: 2569,
    summary: 'ติดตั้งเครื่องปรับอากาศ Daikin ระบบ VRV IV S ภาควิชาวิศวกรรมเครื่องกล คณะวิศวกรรมศาสตร์',
    summaryEn: 'A Daikin VRV IV S air-conditioning system for the Department of Mechanical Engineering, Faculty of Engineering.',
    images: photos('ku-mechanical-engineering', 7), wixPath: '', sortOrder: -7,
  },
  {
    slug: 'pea-north-3-lopburi', title: 'การไฟฟ้าส่วนภูมิภาค เขต 3 (ภาคเหนือ) จังหวัดลพบุรี', titleEn: 'Provincial Electricity Authority, North Area 3, Lopburi',
    client: 'การไฟฟ้าส่วนภูมิภาค เขต 3 (ภาคเหนือ)', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'Split Type Inverter', units: 395, yearBe: 2569,
    summary: 'ติดตั้งแอร์ Daikin Inverter เบอร์ 5 ระดับ 5 ดาว จำนวน 395 ชุด ทดแทนเครื่องอายุเกิน 10 ปี ในอาคารสำนักงานและสถานีไฟฟ้า',
    summaryEn: '395 Daikin Inverter split-type units (energy label No. 5, 5 stars) replacing units over 10 years old in offices and substations.',
    images: photos('pea-north-3', 6), wixPath: '', sortOrder: -6,
  },
  {
    slug: 'siriraj-251-units', title: 'โรงพยาบาลศิริราช (251 เครื่อง)', titleEn: 'Siriraj Hospital (251 units)',
    client: 'โรงพยาบาลศิริราช', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'แยกส่วน Fixed Speed', units: 251, yearBe: 2568,
    summary: 'ติดตั้งแอร์ Daikin แบบแยกส่วน Fixed Speed จำนวน 251 เครื่อง ในหอผู้ป่วยและโถงบริการผู้ป่วย',
    summaryEn: '251 Daikin fixed-speed split units, mostly in patient wards and patient service halls.',
    images: photos('siriraj-251-units', 13), wixPath: '', sortOrder: -5,
  },
  {
    slug: 'dip-ministry-of-commerce', title: 'กรมทรัพย์สินทางปัญญา กระทรวงพาณิชย์', titleEn: 'Department of Intellectual Property, Ministry of Commerce',
    client: 'กรมทรัพย์สินทางปัญญา กระทรวงพาณิชย์', sector: 'GOVERNMENT', brandName: 'Daikin', unitType: 'แบบแขวน 13,000–48,000 BTU', units: 136, yearBe: 2568,
    summary: 'ติดตั้งแอร์ Daikin แบบแยกส่วน ชนิดแขวน ขนาด 13,000–48,000 BTU จำนวน 136 เครื่อง',
    summaryEn: 'Installation of 136 Daikin ceiling-suspended split units, 13,000–48,000 BTU.',
    images: photos('dip-ministry-of-commerce', 10), wixPath: '', sortOrder: -4,
  },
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
