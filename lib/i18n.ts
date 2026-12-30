// Thai is the default language and lives at the root URLs (/products);
// English lives under /en (/en/products). proxy.ts rewrites root URLs to the
// internal /th segment, so every page sits under app/[lang]/.
import { SHOW_PRICES } from './catalogOpen'

export const locales = ['th', 'en'] as const
export type Locale = (typeof locales)[number]
export const hasLocale = (l: string): l is Locale => (locales as readonly string[]).includes(l)

/** Public URL for a path in a language: href('en', '/products') → '/en/products'. */
export function href(lang: Locale, path: string) {
  if (lang === 'th') return path
  return path === '/' ? '/en' : `/en${path}`
}

/** Strip the language prefix from a pathname → the language-neutral path. While a page is
 *  rendered on the server, a Thai path still has the /th that proxy.ts adds. */
export function neutralPath(pathname: string) {
  return pathname.replace(/^\/(en|th)(?=\/|$)/, '') || '/'
}

/** hreflang alternates for a language-neutral path (used in generateMetadata). */
export function alternates(lang: Locale, path: string) {
  return { canonical: href(lang, path), languages: { th: href('th', path), en: href('en', path), 'x-default': href('th', path) } }
}

/** Pick the localized DB field, falling back to Thai when the English one is empty. */
export const pick = (lang: Locale, th: string, en?: string | null) => (lang === 'en' && en ? en : th)

const th = {
  htmlLang: 'th',
  ogLocale: 'th_TH',
  langName: 'ไทย',
  switchTo: 'EN',
  switchLabel: 'Switch to English',
  nav: { products: 'สินค้า', compare: 'เปรียบเทียบ', brands: 'แบรนด์', projectWork: 'งานโครงการ', projects: 'ผลงาน', articles: 'บทความ', faq: 'คำถามที่พบบ่อย', about: 'เกี่ยวกับเรา', contact: 'ติดต่อเรา' },
  menu: 'เมนู',
  quoteCta: 'ขอใบเสนอราคา',
  priceRetail: 'ราคาขายปลีก',
  priceRetailFrom: 'ราคาขายปลีกเริ่มต้น',
  compressorWarranty: (years: number) => `คอมเพรสเซอร์ ${years} ปี`,
  tiers: { economy: 'ประหยัด', value: 'คุ้มค่า', premium: 'พรีเมียม', about: (tier: string, brand: string) => `${tier}: ระดับราคาเทียบกับแอร์ ${brand} ชนิดเดียวกัน` },
  install: { price: 'ค่าติดตั้ง: ติดตั้งฟรี หรือมีค่าบริการเพิ่ม ขึ้นอยู่กับความยากง่ายของหน้างานและระยะสายไฟ', promise: 'เก็บเงินตรงตามใบเสนอราคา ไม่มีการเก็บเพิ่มหน้างาน รับประกันการติดตั้ง 1 ปี' },
  bulk: { offer: 'ซื้อ 3 เครื่องขึ้นไป ขอราคาขายส่งได้', who: 'สำหรับเจ้าของบ้าน เจ้าของโครงการ สถาปนิก ผู้ออกแบบ และผู้รับเหมารายย่อย', button: 'ขอใบเสนอราคา' },
  priceFull: 'ราคาเต็ม',
  askPrice: 'ขอราคา',
  call: 'โทร',
  chatLine: 'แชท LINE',
  theme: { light: 'ธีมสว่าง', dark: 'ธีมมืด', toggle: 'สลับธีม' },
  signIn: 'ลงชื่อเข้าใช้ (ผู้ดูแล)',
  site: {
    title: 'แอร์โก้ โปร-เทค | รับเหมาติดตั้งระบบปรับอากาศ งานโครงการภาครัฐและเอกชน',
    description: 'บริษัท แอร์โก้ โปร-เทค จำกัด รับเหมาออกแบบและติดตั้งระบบปรับอากาศงานโครงการ หน่วยงานราชการ รัฐวิสาหกิจ อาคารสำนักงาน โรงงาน และบ้านพักอาศัย ทั่วประเทศไทย พร้อมบำรุงรักษาและจัดหาแอร์ Daikin, Tasaki, Samsung, LG, Midea, Trane ประสบการณ์กว่า 15 ปี',
    orgDescription: 'ผู้รับเหมาออกแบบและติดตั้งระบบปรับอากาศงานโครงการภาครัฐและเอกชน พร้อมบำรุงรักษาและจัดหาเครื่องปรับอากาศ',
  },
  footer: { about: (y: number) => `ออกแบบ ติดตั้ง และดูแลระบบปรับอากาศ งานโครงการภาครัฐและเอกชน ให้บริการทั่วประเทศไทย ตั้งแต่ปี ${y + 543}`, contact: 'ติดต่อ', menu: 'เมนู', tel: 'โทร', fax: 'แฟกซ์', mobile: 'มือถือ', email: 'อีเมล', hours: 'เวลาทำการ' },
  home: {
    eyebrow: (y: number) => `ผู้รับเหมาระบบปรับอากาศ ทั่วประเทศไทย ตั้งแต่ปี ${y + 543}`,
    h1a: 'ระบบปรับอากาศ', h1b: 'สำหรับงานโครงการ',
    intro: 'สำรวจ ออกแบบ จัดหา ติดตั้ง และดูแลหลังส่งมอบ ครบในทีมเดียว สำหรับหน่วยงานราชการ รัฐวิสาหกิจ อาคารสำนักงาน โรงงาน และบ้านพักอาศัย',
    ctaProject: 'ปรึกษางานโครงการ', ctaPrices: SHOW_PRICES ? 'ดูราคาขายปลีก-ส่ง' : 'ดูสินค้าทั้งหมด', heroAlt: 'ภาพวาดสำนักงานแอร์โก้ โปร-เทค และรถทีมช่าง',
    stats: [['15+', 'ปีประสบการณ์'], ['50+', 'พันธมิตรธุรกิจ'], ['5,000+', 'เครื่องที่ติดตั้ง'], ['ISO 9001:2015', 'มาตรฐานการทำงาน']],
    clientsTitle: 'หน่วยงานราชการและรัฐวิสาหกิจที่เราเคยดูแล',
    projectsEyebrow: 'ผลงานโครงการ', projectsTitle: 'ได้รับความไว้วางใจจากองค์กรภาครัฐและเอกชน', allProjects: (n: number) => `ดูผลงานทั้งหมด ${n} โครงการ`,
    processEyebrow: 'วิธีทำงาน', processTitle: 'ดูแลตั้งแต่สำรวจหน้างานจนถึงหลังส่งมอบ',
    servicesEyebrow: 'บริการของเรา', servicesTitle: 'ครบทุกส่วนของงานระบบปรับอากาศ',
    paths: [
      { path: '/products', title: 'จัดหาเครื่องปรับอากาศ', body: 'จัดหาแอร์หลายแบรนด์ตามสเปกงาน ทั้งพร้อมติดตั้งและไม่รวมติดตั้ง สำหรับโครงการและผู้รับเหมา', cta: 'ดูสินค้า' },
      { path: '/project-work', title: 'ออกแบบและติดตั้งโครงการ', body: 'สำรวจหน้างาน คำนวณโหลด ออกแบบระบบ จัดทำ BOQ ติดตั้ง ทดสอบ และส่งมอบตามสัญญา', cta: 'ดูงานโครงการ' },
      { path: '/contact', title: 'บำรุงรักษาและซ่อมระบบ', body: 'สัญญาบำรุงรักษา (MA) รายปี ล้าง ตรวจเช็ก และซ่อมระบบปรับอากาศของอาคารและหน่วยงาน', cta: 'ติดต่อทีมงาน' },
    ],
    brandsEyebrow: 'แบรนด์ที่ใช้ในงาน', brandsTitle: 'เลือกแบรนด์ให้ตรงสเปกโครงการ',
  },
  units: (n: number) => `${n.toLocaleString('en-US')} เครื่อง`,
  crumbsHome: 'หน้าแรก',
  products: {
    title: 'แอร์ทุกรุ่น พร้อมติดตั้ง หรือไม่รวมติดตั้ง', metaTitle: 'สินค้า แอร์ทุกรุ่น พร้อมติดตั้ง หรือไม่รวมติดตั้ง',
    metaDescription: 'แอร์ Daikin, Tasaki, Samsung, LG, Midea, Trane ทุกประเภท ติดผนัง ตั้ง/แขวน ฝังฝ้า ซ่อนในฝ้า ตู้ตั้งพื้น ซื้อพร้อมติดตั้ง หรือไม่รวมติดตั้งราคาส่งสำหรับผู้รับเหมา',
    intro: 'สำหรับบ้าน ร้านค้า สำนักงาน รวมถึงผู้รับเหมาและช่างที่มีทีมติดตั้งเอง',
    points: [
      ['พร้อมติดตั้ง หรือไม่รวมติดตั้ง', 'เลือกได้ทั้งแบบติดตั้งโดยทีมช่างของเรา หรือรับเฉพาะเครื่องไปติดตั้งเอง'],
      ['ราคาตามจำนวน', 'ผู้รับเหมา ร้านแอร์ และช่างติดตั้ง ขอราคาเป็นรายรุ่นหรือเป็นล็อตโครงการ'],
      ['หลายแบรนด์ในที่เดียว', 'เทียบราคาและสเปกหลายแบรนด์ในใบเสนอราคาเดียว'],
      ['เอกสารครบ จัดส่งทั่วประเทศ', 'ออกใบกำกับภาษีเต็มรูป รับประกันจากผู้ผลิต รับเองหรือส่งถึงหน้างาน'],
    ],
    categoriesLabel: 'หมวดสินค้า',
    filter: { brand: 'แบรนด์', system: 'ระบบ', all: 'ทั้งหมด', inverter: 'Inverter', fixed: 'ธรรมดา (Fixed Speed)', count: 'แสดง {n} รุ่น', none: 'ไม่มีรุ่นที่ตรงกับตัวกรองนี้' },
    quoteTitle: 'ขอราคาแอร์ไม่รวมติดตั้ง', quoteBody: 'แจ้งแบรนด์ รุ่น ขนาด BTU และจำนวนเครื่อง เราจะส่งราคากลับภายในวันทำการ',
  },
  sizePage: {
    systems: { inverter: 'Inverter', fixspeed: 'Fix Speed (ธรรมดา)' },
    title: (name: string) => `${SHOW_PRICES ? 'ราคาแอร์' : 'แอร์'} ${name}`,
    metaDescription: (name: string, from: string | null, count: number) => `${from ? `ราคาแอร์ ${name} เริ่มต้น ${from}` : `แอร์ ${name}`} มี ${count} รุ่น พร้อมสเปกและใบเสนอราคา ซื้อ 3 เครื่องขึ้นไปขอราคาขายส่งได้ที่แอร์โก้ โปร-เทค`,
    intro: (name: string, count: number, from: string | null) => `แอร์ ${name} มี ${count} รุ่น${from ? ` ราคาขายปลีกเริ่มต้น ${from}` : ''}`,
    note: 'ความเย็นจริงของแต่ละรุ่นต่างกันเล็กน้อย หน้านี้รวมรุ่นที่มีขนาดใกล้เคียงกัน',
    bySize: SHOW_PRICES ? 'ดูราคาตามขนาด' : 'ดูรุ่นตามขนาด', otherSizes: (b: string) => `${b} ขนาดอื่น`, otherBrands: (n: number) => `แบรนด์อื่น ขนาด ${n} BTU`,
    quoteTitle: (name: string) => `ขอราคาแอร์ ${name}`,
  },
  brands: {
    metaTitle: 'แบรนด์แอร์ที่จำหน่าย Daikin Tasaki Samsung LG Midea Trane',
    metaDescription: 'แอร์โก้ โปร-เทค จำหน่ายและติดตั้งแอร์ Daikin, Tasaki, Samsung, LG, Midea และ Trane ทั้งปลีก ส่ง และงานโครงการ',
    title: 'แบรนด์แอร์ที่เราจำหน่ายและติดตั้ง', intro: 'เลือกแบรนด์ที่ต้องการ หรือส่งสเปกงานให้ทีมขายช่วยเปรียบเทียบราคาให้',
    count: (n: number) => `${n} รุ่นในแคตตาล็อก`, ask: 'สอบถามรุ่นและราคา',
    brandMetaTitle: (b: string) => `แอร์ ${b} ${SHOW_PRICES ? 'ราคา ' : ''}พร้อมติดตั้ง และราคาส่ง`,
    brandMetaDescription: (b: string) => `จำหน่ายและติดตั้งแอร์ ${b} ทุกรุ่น ราคาส่งสำหรับผู้รับเหมา และงานโครงการภาครัฐ/เอกชน โดย แอร์โก้ โปร-เทค`,
    brandTitle: (b: string) => `แอร์ ${b}`, dealer: 'ตัวแทนจำหน่าย',
    quoteTitle: (b: string) => `ขอราคาแอร์ ${b}`, quoteTitleEmpty: (b: string) => `แอร์ ${b} สอบถามรุ่นและราคา`,
    quoteBody: 'แจ้งรุ่น ขนาด BTU และจำนวน เราส่งใบเสนอราคาทั้งแบบพร้อมติดตั้งและแบบไม่รวมติดตั้ง',
  },
  product: {
    metaTitle: (b: string, m: string, n: string, btu: string) => `แอร์ ${b} ${m} ${n} ${btu}`,
    sizeDescription: (name: string, price: string, unit: string) => `ราคาแอร์ ${name} ${price} รหัสเครื่อง ${unit} พร้อมตารางสเปกและใบเสนอราคา ซื้อ 3 เครื่องขึ้นไปขอราคาขายส่งได้ที่แอร์โก้ โปร-เทค`,
    metaDescription: (n: string, b: string, m: string, btu: string) => `${n} ${b} ${m} ขนาด ${btu} ราคาพร้อมติดตั้ง ราคาส่ง และงานโครงการ`,
    askPrice: 'ขอราคารุ่นนี้', allProducts: 'สินค้าทั้งหมด',
    trust: (c: string) => `ติดตั้งโดยทีมช่าง ${c} · ออกใบกำกับภาษีได้ · รองรับงานจัดซื้อจัดจ้างภาครัฐ`,
    specsTitle: (m: string) => `ขนาดและสเปก ${m}`,
    cols: { size: 'ขนาด', model: 'รุ่น (FCU / CDU)', capacity: 'ความเย็นจริง (BTU/h)', power: 'กำลังไฟ (W)', seer: 'SEER', label: 'ฉลากเบอร์ 5' },
    ask: 'สอบถาม', specNote: 'ข้อมูลสเปกจากแคตตาล็อกผู้ผลิต อาจเปลี่ยนแปลงได้ตามล็อตการผลิต',
    quoteTitle: (m: string) => `ขอใบเสนอราคา ${m}`, quoteBody: 'พร้อมติดตั้ง ไม่รวมติดตั้ง หรืองานโครงการ แจ้งขนาดและจำนวนเครื่อง ทีมขายติดต่อกลับภายในวันทำการ',
    related: 'รุ่นอื่นในหมวดเดียวกัน', photo: (n: number) => `รูปที่ ${n}`,
    summary: (b: string, m: string, type: string, btu: string) => `${type} ${b} ${m} ขนาด ${btu}`,
  },
  projects: {
    metaTitle: 'ผลงานติดตั้งแอร์ งานโครงการภาครัฐและเอกชน',
    metaDescription: 'ผลงานติดตั้งเครื่องปรับอากาศของแอร์โก้ โปร-เทค เช่น โรงพยาบาลศิริราช การรถไฟแห่งประเทศไทย มศว สำนักงานตำรวจแห่งชาติ และบ้านพักอาศัย',
    title: 'ผลงานการติดตั้ง', intro: 'ประสบการณ์กว่า 15 ปี กับงานติดตั้งระบบปรับอากาศให้หน่วยงานภาครัฐ รัฐวิสาหกิจ องค์กรเอกชน และบ้านพักอาศัย',
    sectors: { GOVERNMENT: 'ภาครัฐ / รัฐวิสาหกิจ', PRIVATE: 'เอกชน', RESIDENTIAL: 'บ้านพักอาศัย' },
    brand: 'แบรนด์', type: 'ประเภท', qty: 'จำนวน', year: 'ปีที่ทำงาน', yearValue: (be: number) => `ปี ${be}`,
  },
  projectWork: {
    metaTitle: 'รับเหมาติดตั้งแอร์งานโครงการ ภาครัฐและเอกชน',
    metaDescription: 'รับงานติดตั้งระบบปรับอากาศโครงการ หน่วยงานราชการ รัฐวิสาหกิจ อาคารสำนักงาน โรงงาน โรงพยาบาล มหาวิทยาลัย ตั้งแต่สำรวจ คำนวณโหลด ออกแบบ จนส่งมอบ',
    title: 'ติดตั้งแอร์งานโครงการ ภาครัฐ & เอกชน',
    intro: 'ตั้งแต่ให้คำปรึกษา ออกแบบ ไปจนถึงติดตั้งและดูแลหลังการขาย สำหรับหน่วยงานราชการ รัฐวิสาหกิจ อาคารสำนักงาน โรงงาน และโครงการขนาดใหญ่',
    stepsTitle: 'ขั้นตอนการทำงาน',
    stepsShort: ['สำรวจ', 'ออกแบบ', 'เสนอราคา', 'ติดตั้ง', 'ส่งมอบ'], // one word each, for the phone layout
    steps: [
      ['สำรวจหน้างาน', 'ทีมวิศวกรสำรวจพื้นที่จริง วัดขนาดห้อง ตรวจโครงสร้าง ไฟฟ้า และแนวท่อ'],
      ['คำนวณโหลดและออกแบบ', 'คำนวณภาระความเย็น เลือกระบบที่เหมาะ (Split, Cassette, Duct, VRF, Chiller) พร้อมแบบติดตั้ง'],
      ['เสนอราคา / TOR', 'จัดทำใบเสนอราคา BOQ และเอกสารประกอบสำหรับงานจัดซื้อจัดจ้างภาครัฐ'],
      ['ติดตั้งและทดสอบระบบ', 'ติดตั้งโดยทีมช่างของบริษัท ทดสอบแรงดัน สุญญากาศ และค่าการทำงานก่อนส่งมอบ'],
      ['ส่งมอบและบริการหลังการขาย', 'ส่งมอบพร้อมเอกสาร รับประกันงานติดตั้ง และสัญญาบำรุงรักษา (MA) รายปี'],
    ],
    systemsTitle: 'ระบบที่รับติดตั้ง',
    systems: ['แอร์ติดผนัง / Split Type', 'ตั้ง/แขวน', 'ฝังฝ้า Cassette', 'ซ่อนในฝ้า / Duct', 'ตู้ตั้งพื้น', 'VRF / VRV', 'AHU / Chiller', 'ระบบท่อลมและระบายอากาศ'],
    quoteTitle: 'ส่งรายละเอียดโครงการ', quoteBody: 'แนบข้อมูลเบื้องต้น เช่น ชื่อหน่วยงาน พื้นที่ จำนวนห้อง หรือเลข TOR ทีมโครงการจะติดต่อกลับเพื่อนัดสำรวจหน้างาน',
  },
  about: {
    metaDescription: (y: number) => `บริษัท แอร์โก้ โปร-เทค จำกัด ก่อตั้งปี พ.ศ. ${y + 543} ผู้เชี่ยวชาญระบบปรับอากาศครบวงจร มาตรฐาน ISO 9001:2015`,
    intro: (y: number) => `ก่อตั้งเมื่อปี พ.ศ. ${y + 543} ผู้ให้บริการโซลูชันระบบปรับอากาศครบวงจร สำหรับภาครัฐ เอกชน และที่พักอาศัย`,
    values: [
      ['ประสบการณ์และความเชี่ยวชาญ', 'ทีมวิศวกรและช่างที่ผ่านงานติดตั้งระบบปรับอากาศหลากหลายขนาด ตั้งแต่บ้านพักอาศัยจนถึงโครงการภาครัฐ'],
      ['มุ่งเน้นความต้องการของลูกค้า', 'ออกแบบระบบให้เหมาะกับการใช้งานจริงและงบประมาณ'],
      ['บริการครบวงจร', 'ให้คำปรึกษา ออกแบบ จำหน่าย ติดตั้ง และบำรุงรักษา'],
      ['คุณภาพที่เชื่อถือได้', 'ทำงานตามระบบบริหารงานคุณภาพ ISO 9001:2015'],
    ],
    visionTitle: 'วิสัยทัศน์',
    vision: 'มุ่งสู่การเป็นผู้นำด้านโซลูชันระบบปรับอากาศครบวงจร ด้วยการบริการที่ได้มาตรฐานและผลิตภัณฑ์ที่มีคุณภาพ เพื่อสร้างความพึงพอใจสูงสุดให้กับลูกค้า',
  },
  faq: {
    metaTitle: 'คำถามที่พบบ่อย ราคา ติดตั้ง รับประกัน และการดูแลแอร์',
    metaDescription: 'รวมคำตอบเรื่องค่าติดตั้งแอร์ ราคาส่ง ใบกำกับภาษี พื้นที่ให้บริการ การรับประกัน งานโครงการภาครัฐ การเลือก BTU และการล้างแอร์ จากแอร์โก้ โปร-เทค',
    title: 'คำถามที่พบบ่อย', intro: 'เรื่องราคา การติดตั้ง งานโครงการ และการดูแลแอร์', readArticle: 'อ่านบทความเต็ม',
    quoteTitle: 'ยังไม่เจอคำตอบ?', quoteBody: 'ฝากคำถามหรือรายละเอียดงานไว้ ทีมขายจะติดต่อกลับภายในวันทำการ',
  },
  contact: {
    metaTitle: 'ติดต่อเรา / ขอใบเสนอราคา', title: 'ขอใบเสนอราคา / ติดต่อทีมขาย', intro: 'กรอกแบบฟอร์ม หรือโทรหาเราได้ในเวลาทำการ',
    phone: 'โทรศัพท์', email: 'อีเมล', address: 'ที่อยู่', openMap: 'เปิดใน Google Maps →', hours: 'เวลาทำการ',
  },
  form: {
    interested: 'สนใจรุ่น', kind: 'ประเภทงาน',
    kinds: { INSTALL: 'ซื้อพร้อมติดตั้ง', PROJECT: 'งานโครงการ (รัฐ/เอกชน)', WHOLESALE: 'แอร์ไม่รวมติดตั้ง', SERVICE: 'ล้าง / ซ่อม / MA' },
    name: 'ชื่อ-นามสกุล *', phone: 'เบอร์โทร *', lineId: 'LINE ID', company: 'บริษัท / หน่วยงาน', btu: 'ขนาด BTU', notSure: 'ยังไม่แน่ใจ',
    qty: 'จำนวน (เครื่อง)', province: 'จังหวัด', email: 'อีเมล', message: 'รายละเอียดเพิ่มเติม',
    messagePh: 'เช่น ขนาดห้อง จำนวนห้อง วันที่ต้องการติดตั้ง เลข TOR/โครงการ',
    submit: 'ส่งขอใบเสนอราคา', sending: 'กำลังส่ง…', privacy: 'ข้อมูลของคุณใช้เพื่อติดต่อกลับเรื่องใบเสนอราคาเท่านั้น',
    doneTitle: 'ได้รับข้อมูลแล้ว ขอบคุณครับ', doneBody: 'ทีมขายจะติดต่อกลับภายในวันทำการ',
    errors: { kind: 'กรุณาเลือกประเภทงาน', name: 'กรุณากรอกชื่อ', phone: 'กรุณากรอกเบอร์โทรให้ถูกต้อง', busy: 'ส่งข้อมูลบ่อยเกินไป กรุณารอสักครู่ หรือโทร/LINE หาเราโดยตรง' },
  },
  compare: {
    metaTitle: `เปรียบเทียบแอร์ สเปก ค่าไฟ SEER${SHOW_PRICES ? ' ราคา' : ''}`,
    metaDescription: 'เปรียบเทียบแอร์ Tasaki และแบรนด์อื่นสูงสุด 3 รุ่น ดูความเย็นจริง กำลังไฟ SEER ฉลากเบอร์ 5 ขนาดเครื่อง น้ำยา และท่อ แบบเทียบกันทีละบรรทัด',
    title: 'เปรียบเทียบแอร์', intro: 'เลือกแบรนด์ รุ่น และขนาด ได้สูงสุด 3 รุ่น ข้ามแบรนด์ได้ แถวที่ค่าไม่เท่ากันจะถูกไฮไลต์',
    slot: (n: number) => `รุ่นที่ ${n}`, pickBrand: 'เลือกแบรนด์', noModels: 'เร็วๆ นี้', choose: '+ เลือกแอร์', change: 'เปลี่ยนรุ่น', allTypes: 'ทุกประเภท', close: 'ปิด', pickModel: 'เลือกรุ่น', pickSize: 'ขนาด', remove: 'นำออก', add: '+ เพิ่มรุ่น',
    onlyDiff: 'แสดงเฉพาะที่ต่างกัน', empty: 'เลือกอย่างน้อย 2 รุ่นเพื่อเริ่มเปรียบเทียบ', viewProduct: 'ดูรุ่นนี้', quote: 'ขอราคารุ่นที่เลือก',
    share: 'คัดลอกลิงก์', copied: 'คัดลอกแล้ว', compareThis: 'เปรียบเทียบรุ่นนี้', phase1: 'ไฟ 1 เฟส', phase3: 'ไฟ 3 เฟส',
  },
  articles: {
    metaTitle: 'บทความเรื่องแอร์ เคล็ดลับ ดูแลรักษา ประหยัดไฟ',
    metaDescription: 'บทความความรู้เรื่องแอร์จาก แอร์โก้ โปร-เทค: เลือก BTU ให้พอดีห้อง แอร์ Inverter ล้างแอร์บ่อยแค่ไหน แอร์น้ำหยด แอร์มีกลิ่น ประหยัดค่าไฟ และระบบ VRV/VRF',
    title: 'บทความเรื่องแอร์', intro: 'เคล็ดลับเลือกแอร์ ดูแลรักษา และประหยัดค่าไฟ จากทีมช่างและวิศวกรของเรา',
    readMore: 'อ่านต่อ', back: '← บทความทั้งหมด', more: 'บทความอื่นที่น่าอ่าน', thaiOnly: '',
    ctaTitle: 'ปรึกษาเรื่องแอร์กับทีมงาน', ctaBody: 'เลือกแอร์ ติดตั้ง ล้าง/ซ่อม หรืองานโครงการ ทักมาได้เลย',
  },
  notFound: { title: 'ไม่พบหน้าที่ต้องการ', body: 'หน้านี้อาจถูกย้ายแล้ว ลองดูสินค้าหรือติดต่อทีมขาย', bodyNoCatalog: 'หน้านี้อาจถูกย้ายแล้ว ติดต่อทีมขายได้เลย', products: 'ดูสินค้า', contact: 'ติดต่อเรา' },
  catalogUpdate: { title: 'กำลังอัปเดตรุ่นและราคาใหม่', intro: 'เราปรับปรุงรุ่นและราคาแอร์ทุกสิ้นปี ระหว่างนี้แจ้งแบรนด์ ขนาด และจำนวนที่ต้องการ ทีมขายจะส่งราคาล่าสุดให้โดยตรง' },
}

export type Dict = typeof th

const en: Dict = {
  htmlLang: 'en',
  ogLocale: 'en_US',
  langName: 'English',
  switchTo: 'TH',
  switchLabel: 'เปลี่ยนเป็นภาษาไทย',
  nav: { products: 'Products', compare: 'Compare', brands: 'Brands', projectWork: 'Project Work', projects: 'Portfolio', articles: 'Articles', faq: 'FAQ', about: 'About', contact: 'Contact' },
  menu: 'Menu',
  quoteCta: 'Get a Quote',
  priceRetail: 'Retail price',
  priceRetailFrom: 'Retail price from',
  compressorWarranty: (years: number) => `Compressor ${years} yrs`,
  tiers: { economy: 'Economy', value: 'Value', premium: 'Premium', about: (tier: string, brand: string) => `${tier}: price level among ${brand} models of the same type` },
  install: { price: 'Installation: free, or with a service charge depending on how difficult the site is and the length of the wiring', promise: 'You pay exactly what the quotation says. Nothing is added on site. Installation is guaranteed for 1 year.' },
  bulk: { offer: 'Buying 3 units or more? Ask for wholesale prices', who: 'For homeowners, project owners, architects, designers and subcontractors', button: 'Request a quote' },
  priceFull: 'Full price',
  askPrice: 'Get a price',
  call: 'Call',
  chatLine: 'Chat on LINE',
  theme: { light: 'Light theme', dark: 'Dark theme', toggle: 'Toggle theme' },
  signIn: 'Staff sign-in',
  site: {
    title: 'Airgo Pro-Tech | Air-Conditioning Contractor for Projects in Thailand',
    description: 'Airgo Pro-Tech Co., Ltd. designs and installs air-conditioning systems for government agencies, state enterprises, offices, factories and homes nationwide across Thailand, with maintenance and supply of Daikin, Tasaki, Samsung, LG, Midea and Trane units. Over 15 years of experience.',
    orgDescription: 'Contractor designing and installing air-conditioning systems for government and private projects, with maintenance and equipment supply.',
  },
  footer: { about: (y: number) => `Air-conditioning design, installation and maintenance for government and private projects, nationwide across Thailand, since ${y}.`, contact: 'Contact', menu: 'Menu', tel: 'Tel', fax: 'Fax', mobile: 'Mobile', email: 'Email', hours: 'Hours' },
  home: {
    eyebrow: (y: number) => `Air-conditioning contractor across Thailand since ${y}`,
    h1a: 'Air-conditioning', h1b: 'for project work',
    intro: 'One team to survey, design, supply, install and maintain, for government agencies, state enterprises, office buildings, factories and homes.',
    ctaProject: 'Discuss your project', ctaPrices: SHOW_PRICES ? 'Retail & trade prices' : 'See all products', heroAlt: 'Illustration of the Airgo Pro-Tech office and service trucks',
    stats: [['15+', 'Years of experience'], ['50+', 'Business partners'], ['5,000+', 'Units installed'], ['ISO 9001:2015', 'Quality management']],
    clientsTitle: 'Government agencies and state enterprises we have worked for',
    projectsEyebrow: 'Project portfolio', projectsTitle: 'Trusted by government and private organisations', allProjects: (n: number) => `View all ${n} projects`,
    processEyebrow: 'How we work', processTitle: 'With you from site survey to after-sales care',
    servicesEyebrow: 'Our services', servicesTitle: 'Every part of an air-conditioning project',
    paths: [
      { path: '/products', title: 'Equipment supply', body: 'Air conditioners from several brands to your specification, installed or unit only, for projects and contractors.', cta: 'View products' },
      { path: '/project-work', title: 'Project design & installation', body: 'Site survey, load calculation, system design, BOQ, installation, testing and handover to contract.', cta: 'Project work' },
      { path: '/contact', title: 'Maintenance & repair', body: 'Annual maintenance (MA) contracts, cleaning, inspection and repair for buildings and organisations.', cta: 'Contact our team' },
    ],
    brandsEyebrow: 'Brands we work with', brandsTitle: 'The right brand for your project spec',
  },
  units: (n: number) => `${n.toLocaleString('en-US')} units`,
  crumbsHome: 'Home',
  products: {
    title: 'All models, installed or unit only', metaTitle: 'Products: Air Conditioners Installed or Unit Only',
    metaDescription: 'Daikin, Tasaki, Samsung, LG, Midea and Trane air conditioners: wall mounted, ceiling/floor, cassette, ceiling concealed and floor standing. Buy installed, or unit only at trade prices.',
    intro: 'For homes, shops and offices, and for contractors and installers with their own crews.',
    points: [
      ['Installed or unit only', 'Have our technicians install it, or take the units and install them yourself.'],
      ['Volume pricing', 'Contractors, AC shops and installers can request pricing per model or per project lot.'],
      ['Many brands, one quote', 'Compare prices and specs across brands in a single quotation.'],
      ['Full paperwork, nationwide delivery', 'Full tax invoice and manufacturer warranty; pick up or delivered to site.'],
    ],
    categoriesLabel: 'Categories',
    filter: { brand: 'Brand', system: 'System', all: 'All', inverter: 'Inverter', fixed: 'Fixed speed', count: 'Showing {n} models', none: 'No models match this filter' },
    quoteTitle: 'Request unit-only pricing', quoteBody: 'Tell us the brand, model, BTU size and quantity and we will send pricing within one business day.',
  },
  sizePage: {
    systems: { inverter: 'Inverter', fixspeed: 'Fixed Speed' },
    title: (name: string) => `${name} Air Conditioner${SHOW_PRICES ? ' Price' : ''}`,
    metaDescription: (name: string, from: string | null, count: number) => `${name} air conditioner ${from ? `price in Thailand from ${from}` : 'in Thailand'}, ${count} model(s) with full specs. Request a quote from Airgo Pro-Tech, with wholesale prices from 3 units.`,
    intro: (name: string, count: number, from: string | null) => `${name}: ${count} model(s)${from ? `, retail price from ${from}` : ''}`,
    note: 'Actual cooling capacity differs slightly between models. This page lists models of about the same size.',
    bySize: SHOW_PRICES ? 'Prices by size' : 'Models by size', otherSizes: (b: string) => `Other ${b} sizes`, otherBrands: (n: number) => `Other brands, ${n} BTU`,
    quoteTitle: (name: string) => `Get a quote: ${name}`,
  },
  brands: {
    metaTitle: 'Air Conditioner Brands: Daikin, Tasaki, Samsung, LG, Midea, Trane',
    metaDescription: 'Airgo Pro-Tech sells and installs Daikin, Tasaki, Samsung, LG, Midea and Trane air conditioners: retail, trade and project supply.',
    title: 'Brands we sell and install', intro: 'Pick a brand, or send us your spec and our sales team will compare prices for you.',
    count: (n: number) => `${n} models in catalogue`, ask: 'Ask for models & prices',
    brandMetaTitle: (b: string) => `${b} Air Conditioners: ${SHOW_PRICES ? 'Prices, ' : ''}Installation & Trade`,
    brandMetaDescription: (b: string) => `${b} air conditioners supplied and installed by Airgo Pro-Tech, with trade pricing for contractors and government/private project supply.`,
    brandTitle: (b: string) => `${b} Air Conditioners`, dealer: 'Authorised dealer',
    quoteTitle: (b: string) => `Get a ${b} quote`, quoteTitleEmpty: (b: string) => `${b}: ask for models & prices`,
    quoteBody: 'Tell us the model, BTU size and quantity. We quote both installed and unit-only prices.',
  },
  product: {
    metaTitle: (b: string, m: string, n: string, btu: string) => `${b} ${m} ${n} ${btu}`,
    sizeDescription: (name: string, price: string, unit: string) => `${name} air conditioner price in Thailand: ${price}. Unit ${unit}, full specs and quotes from Airgo Pro-Tech, with wholesale prices from 3 units.`,
    metaDescription: (n: string, b: string, m: string, btu: string) => `${b} ${m} ${n}, ${btu}. Installed, unit-only or project pricing from Airgo Pro-Tech.`,
    askPrice: 'Get a price', allProducts: 'All products',
    trust: (c: string) => `Installed by ${c} technicians · Full tax invoice · Public procurement supported`,
    specsTitle: (m: string) => `${m} sizes & specifications`,
    cols: { size: 'Size', model: 'Model (FCU / CDU)', capacity: 'Rated cooling (BTU/h)', power: 'Power input (W)', seer: 'SEER', label: 'Energy label No.5' },
    ask: 'Ask', specNote: 'Specifications from the manufacturer catalogue; may change between production lots.',
    quoteTitle: (m: string) => `Request a ${m} quote`, quoteBody: 'Installed, unit only or project supply: tell us the size and quantity and we will reply within one business day.',
    related: 'More in this category', photo: (n: number) => `Photo ${n}`,
    summary: (b: string, m: string, type: string, btu: string) => `${b} ${m} ${type} air conditioner, available in ${btu}. Supplied and installed by Airgo Pro-Tech for homes, offices and government or private projects, or sold unit only at trade prices.`,
  },
  projects: {
    metaTitle: 'Portfolio: Government & Private Air-Conditioning Projects',
    metaDescription: 'Air-conditioning projects by Airgo Pro-Tech, including Siriraj Hospital, the State Railway of Thailand, Srinakharinwirot University, the Royal Thai Police and private residences.',
    title: 'Installation portfolio', intro: 'Over 15 years installing air-conditioning for government agencies, state enterprises, private companies and homes.',
    sectors: { GOVERNMENT: 'Government / State enterprise', PRIVATE: 'Private sector', RESIDENTIAL: 'Residential' },
    brand: 'Brand', type: 'Type', qty: 'Quantity', year: 'Year', yearValue: (be: number) => String(be - 543),
  },
  projectWork: {
    metaTitle: 'Air-Conditioning Contractor for Government & Private Projects',
    metaDescription: 'Air-conditioning installation for government agencies, state enterprises, offices, factories, hospitals and universities: survey, load calculation, design and handover.',
    title: 'Air-conditioning for government & private projects',
    intro: 'From consulting and design to installation and after-sales care, for government agencies, state enterprises, offices, factories and large developments.',
    stepsTitle: 'How we work',
    stepsShort: ['Survey', 'Design', 'Quote', 'Install', 'Handover'], // one word each, for the phone layout
    steps: [
      ['Site survey', 'Our engineers survey the site: room sizes, structure, electrical supply and pipe routes.'],
      ['Load calculation & design', 'Cooling-load calculation and the right system (Split, Cassette, Duct, VRF, Chiller) with installation drawings.'],
      ['Quotation / TOR', 'Quotation, BOQ and supporting documents for public procurement.'],
      ['Installation & commissioning', 'Installed by our own crews; pressure, vacuum and performance tested before handover.'],
      ['Handover & after-sales', 'Handover with documentation, installation warranty and annual maintenance (MA) contracts.'],
    ],
    systemsTitle: 'Systems we install',
    systems: ['Wall mounted / Split type', 'Ceiling / Floor', 'Cassette', 'Ceiling concealed / Duct', 'Floor standing', 'VRF / VRV', 'AHU / Chiller', 'Ductwork & ventilation'],
    quoteTitle: 'Send us your project', quoteBody: 'Share the basics (organisation, area, number of rooms or TOR number) and our project team will arrange a site survey.',
  },
  about: {
    metaDescription: (y: number) => `Airgo Pro-Tech Co., Ltd., founded in ${y}: complete air-conditioning solutions to ISO 9001:2015.`,
    intro: (y: number) => `Founded in ${y}, providing complete air-conditioning solutions for government, business and homes.`,
    values: [
      ['Experience & expertise', 'Engineers and technicians experienced in systems of every size, from homes to government projects.'],
      ['Customer focus', 'Systems designed around real use and budget.'],
      ['End-to-end service', 'Consulting, design, supply, installation and maintenance.'],
      ['Reliable quality', 'Work carried out under an ISO 9001:2015 quality management system.'],
    ],
    visionTitle: 'Vision',
    vision: 'To lead in complete air-conditioning solutions through standardised service and quality products, for the highest customer satisfaction.',
  },
  faq: {
    metaTitle: 'FAQ: Prices, Installation, Guarantee and Care',
    metaDescription: 'Answers from Airgo Pro-Tech on installation charges, wholesale prices, tax invoices, service area, guarantees, government projects, choosing BTU and cleaning.',
    title: 'Frequently asked questions', intro: 'Prices, installation, project work and looking after your air conditioner.', readArticle: 'Read the full article (Thai)',
    quoteTitle: 'Didn’t find your answer?', quoteBody: 'Leave your question or job details and our sales team will reply within one working day.',
  },
  contact: {
    metaTitle: 'Contact / Get a Quote', title: 'Get a quote / Contact sales', intro: 'Fill in the form, or call us during business hours.',
    phone: 'Phone', email: 'Email', address: 'Address', openMap: 'Open in Google Maps →', hours: 'Business hours',
  },
  form: {
    interested: 'Model', kind: 'Type of request',
    kinds: { INSTALL: 'Buy with installation', PROJECT: 'Project (gov./private)', WHOLESALE: 'Unit only', SERVICE: 'Cleaning / Repair / MA' },
    name: 'Full name *', phone: 'Phone *', lineId: 'LINE ID', company: 'Company / Organisation', btu: 'BTU size', notSure: 'Not sure yet',
    qty: 'Quantity (units)', province: 'Province', email: 'Email', message: 'Details',
    messagePh: 'e.g. room size, number of rooms, preferred installation date, TOR/project number',
    submit: 'Request a quote', sending: 'Sending…', privacy: 'Your details are only used to reply to your quotation request.',
    doneTitle: 'Thank you, we have your request', doneBody: 'Our sales team will contact you within one business day.',
    errors: { kind: 'Please choose a request type', name: 'Please enter your name', phone: 'Please enter a valid phone number', busy: 'Too many requests. Please wait a moment, or call / LINE us directly.' },
  },
  compare: {
    metaTitle: `Compare Air Conditioners: Specs, SEER, Power${SHOW_PRICES ? ', Price' : ''}`,
    metaDescription: 'Compare up to 3 Tasaki and other air conditioners side by side: rated capacity, power input, SEER, energy label, dimensions, refrigerant and piping.',
    title: 'Compare air conditioners', intro: 'Choose brand, model and size for up to 3 air conditioners, across brands. Rows that differ are highlighted.',
    slot: (n: number) => `Model ${n}`, pickBrand: 'Choose a brand', noModels: 'Coming soon', choose: '+ Choose an AC', change: 'Change', allTypes: 'All types', close: 'Close', pickModel: 'Choose a model', pickSize: 'Size', remove: 'Remove', add: '+ Add model',
    onlyDiff: 'Show differences only', empty: 'Choose at least 2 models to compare', viewProduct: 'View model', quote: 'Get a quote for these',
    share: 'Copy link', copied: 'Copied', compareThis: 'Compare this model', phase1: 'Single-phase', phase3: 'Three-phase',
  },
  articles: {
    metaTitle: 'Air Conditioning Articles & Tips',
    metaDescription: 'Air-conditioning know-how from Airgo Pro-Tech (in Thai): choosing BTU, inverter vs fixed speed, cleaning, water leaks, odours, saving energy and VRV/VRF systems.',
    title: 'Articles', intro: 'Tips on choosing, maintaining and saving energy with air conditioners.',
    readMore: 'Read', back: '← All articles', more: 'More articles', thaiOnly: 'Our articles are written in Thai.',
    ctaTitle: 'Talk to our air-conditioning team', ctaBody: 'Choosing a unit, installation, cleaning/repair or a project: get in touch.',
  },
  notFound: { title: 'Page not found', body: 'This page may have moved. Try our products or contact sales.', bodyNoCatalog: 'This page may have moved. Please contact sales.', products: 'View products', contact: 'Contact us' },
  catalogUpdate: { title: 'New models and prices are on the way', intro: 'We update our models and prices at every year-end. Meanwhile, tell us the brand, size and quantity you need and our sales team will send you the latest price.' },
}

export const dictionaries: Record<Locale, Dict> = { th, en }
export const getDict = (lang: Locale) => dictionaries[lang]

/** Thai product-type names sometimes start with "เครื่องปรับอากาศชนิด…"; shorten for chips. */
export const shortType = (lang: Locale, nameTh: string, nameEn: string) =>
  lang === 'en' ? nameEn : nameTh.replace('เครื่องปรับอากาศ', '').replace('ชนิด', '').trim()
