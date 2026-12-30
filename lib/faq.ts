import { company, fullAddress } from './site'
import { SHOW_OFFER_NOTES } from './catalogOpen'
import { getDict, type Locale } from './i18n'

// Questions and answers of /faq, also used for its FAQPage JSON-LD and llms.txt.
// Company facts come from lib/site.ts and the `install` texts, so they can't drift apart;
// air-conditioner advice follows the site's own articles (`article` = slug of the source).
export type Faq = { q: string; a: string; article?: string }
export type FaqGroup = { title: string; items: Faq[] }

const BRANDS = 'Daikin, Tasaki, Samsung, LG, Midea'

export function getFaq(lang: Locale): FaqGroup[] {
  const { install } = getDict(lang)
  // Off together with the installation note on the product pages, which says the same.
  const installFee = (q: string): Faq[] => (SHOW_OFFER_NOTES ? [{ q, a: `${install.price} ${install.promise}` }] : [])
  if (lang === 'en') return [
    { title: 'Prices and quotations', items: [
      { q: 'How do I get a quotation?', a: `Fill in the quotation form on this site, message us on LINE ${company.lineId}, or call ${company.phone}. Tell us the brand, BTU size, number of units and where they will be installed. Our sales team replies within one working day.` },
      ...installFee('Is there an installation charge?'),
      { q: 'Do you offer wholesale prices?', a: 'Yes. You can ask for a wholesale price when buying 3 units or more. This is open to homeowners, project owners, architects, designers and small contractors.' },
      { q: 'Can I buy the air conditioner without installation?', a: 'Yes. You can buy units installed by our team, or units only for your own technicians to install.' },
      { q: 'Can you issue a tax invoice?', a: 'Yes, we issue full tax invoices.' },
    ] },
    { title: 'Installation and service', items: [
      { q: 'Which areas do you cover?', a: 'We deliver and install nationwide across Thailand.' },
      { q: 'Which brands do you sell and install?', a: `${BRANDS} and Trane. We can compare several brands in one quotation.` },
      { q: 'How long is the installation guarantee?', a: 'Our installation work is guaranteed for 1 year. The air conditioner itself is covered by the manufacturer’s warranty, which depends on the brand and model.' },
      { q: 'Do you clean and repair air conditioners?', a: 'Yes. We clean, inspect and repair air-conditioning systems, and offer yearly maintenance agreements (MA) for buildings and organisations.' },
      { q: 'Where is your office and when are you open?', a: `${fullAddress()}. Open Monday to Saturday, 08:00–17:00. Office ${company.landline}, sales ${company.phone}.` },
    ] },
    { title: 'Government and private projects', items: [
      { q: 'Do you take on government projects?', a: 'Yes. We work for government agencies, state enterprises, offices, factories, hospitals and universities, and prepare quotations, BOQs and supporting documents for public procurement.' },
      { q: 'What are the steps of a project?', a: 'There are 5 steps: site survey, load calculation and design, quotation and BOQ, installation and testing, then handover with after-sales service.' },
      { q: 'Which systems do you install?', a: 'Wall-mounted, ceiling/floor, cassette, ducted and floor-standing units, VRF/VRV, AHU and chiller systems, plus ductwork and ventilation.' },
    ] },
    { title: 'Choosing and looking after an air conditioner', items: [
      { q: 'What BTU size does my room need?', a: 'As a first estimate, multiply the floor area in square metres by 600 for a bedroom or living room, 700 for a kitchen, or 800 for a workroom or a very sunny room. A 12 m² bedroom needs about 7,200 BTU, so a 9,000 BTU unit fits. Many people, large windows or a west-facing room need more.', article: 'btu-เท่าไหร่ถึงจะพอดี-airgo-protech-ช่วยเลือกขนาดแอร์ให้เหมาะกับห้องของคุณ' },
      { q: 'What is the difference between inverter and fixed-speed units?', a: 'An inverter changes its compressor speed to match the cooling needed, so it uses less electricity, keeps a steadier temperature and runs more quietly. A fixed-speed compressor runs at one speed and switches on and off.', article: 'แอร์-inverter-vs-แอร์ธรรมดา-ต่างกันอย่างไร' },
      { q: 'How often should an air conditioner be cleaned?', a: 'At home, at least twice a year (every 6 months). Heavily used units, such as in offices or restaurants, every 3–4 months. Very dusty places, such as roadsides or factories, every 1–2 months.', article: 'แอร์จะสะอาด-ค่าไฟไม่ขาดใจ-ต้องล้างแอร์บ่อยแค่ไหนกันนะ' },
      { q: 'Why is my air conditioner dripping water?', a: 'The most common cause is a blocked drain pipe. Others are a full drain tray, a unit that is not level, or worn pipe insulation. If cleaning the filter and checking the drain does not help, call a technician.', article: 'แอร์น้ำหยด-airgo-protech-มีคำตอบ' },
      { q: 'When should I replace an old air conditioner?', a: 'Consider replacing it when it is over 10 years old, or when the electricity bill rises unusually, it needs refrigerant often, cools slowly or is noisy. Have a technician check it before you decide.', article: 'แอร์เก่า-เมื่อไหร่ควรเปลี่ยน' },
    ] },
  ]
  return [
    { title: 'ราคาและใบเสนอราคา', items: [
      { q: 'ขอใบเสนอราคาได้อย่างไร?', a: `กรอกแบบฟอร์มขอใบเสนอราคาบนเว็บไซต์ ทักไลน์ ${company.lineId} หรือโทร ${company.phone} แจ้งแบรนด์ ขนาด BTU จำนวนเครื่อง และสถานที่ติดตั้ง ทีมขายจะติดต่อกลับภายในวันทำการ` },
      ...installFee('ติดตั้งแอร์มีค่าใช้จ่ายเพิ่มไหม?'),
      { q: 'ซื้อแอร์หลายเครื่องได้ราคาส่งไหม?', a: 'ได้ ซื้อ 3 เครื่องขึ้นไปขอราคาขายส่งได้ ทั้งเจ้าของบ้าน เจ้าของโครงการ สถาปนิก ผู้ออกแบบ และผู้รับเหมารายย่อย' },
      { q: 'ซื้อเฉพาะเครื่อง ไม่รวมติดตั้งได้ไหม?', a: 'ได้ เลือกได้ทั้งแบบพร้อมติดตั้งโดยทีมช่างของเรา หรือรับเฉพาะเครื่องไปติดตั้งเอง' },
      { q: 'ออกใบกำกับภาษีได้ไหม?', a: 'ได้ เราออกใบกำกับภาษีเต็มรูปให้' },
    ] },
    { title: 'การติดตั้งและบริการ', items: [
      { q: 'ให้บริการพื้นที่ไหนบ้าง?', a: 'จัดส่งและติดตั้งทั่วประเทศไทย' },
      { q: 'จำหน่ายและติดตั้งแอร์แบรนด์อะไรบ้าง?', a: `${BRANDS} และ Trane เทียบราคาและสเปกหลายแบรนด์ในใบเสนอราคาเดียวได้` },
      { q: 'รับประกันงานติดตั้งนานเท่าไร?', a: 'รับประกันงานติดตั้ง 1 ปี ส่วนตัวเครื่องรับประกันโดยผู้ผลิต ระยะเวลาขึ้นอยู่กับแบรนด์และรุ่น' },
      { q: 'มีบริการล้างและซ่อมแอร์ไหม?', a: 'มี เรารับล้าง ตรวจเช็ก และซ่อมระบบปรับอากาศ รวมถึงทำสัญญาบำรุงรักษา (MA) รายปีสำหรับอาคารและหน่วยงาน' },
      { q: 'สำนักงานอยู่ที่ไหน เปิดกี่โมง?', a: `${fullAddress()} เปิด${company.hours} น. โทร ${company.landline} (${company.landlineRole.th}) หรือ ${company.phone} (${company.phoneRole.th})` },
    ] },
    { title: 'งานโครงการภาครัฐและเอกชน', items: [
      { q: 'รับงานโครงการภาครัฐไหม?', a: 'รับ เราทำงานให้หน่วยงานราชการ รัฐวิสาหกิจ อาคารสำนักงาน โรงงาน โรงพยาบาล และมหาวิทยาลัย พร้อมจัดทำใบเสนอราคา BOQ และเอกสารประกอบงานจัดซื้อจัดจ้างภาครัฐ' },
      { q: 'งานโครงการมีขั้นตอนอย่างไร?', a: 'มี 5 ขั้นตอน คือ สำรวจหน้างาน คำนวณโหลดและออกแบบ เสนอราคาและ BOQ ติดตั้งและทดสอบระบบ แล้วส่งมอบพร้อมบริการหลังการขาย' },
      { q: 'รับติดตั้งระบบปรับอากาศแบบไหนบ้าง?', a: 'แอร์ติดผนัง ตั้ง/แขวน ฝังฝ้า ซ่อนในฝ้า ตู้ตั้งพื้น ระบบ VRF/VRV, AHU และ Chiller รวมถึงระบบท่อลมและระบายอากาศ' },
    ] },
    { title: 'การเลือกและดูแลแอร์', items: [
      { q: 'ห้องขนาดนี้ต้องใช้แอร์กี่ BTU?', a: 'ประเมินเบื้องต้นได้โดยนำพื้นที่ห้อง (ตารางเมตร) คูณ 600 สำหรับห้องนอนหรือห้องนั่งเล่น คูณ 700 สำหรับห้องครัว และคูณ 800 สำหรับห้องทำงานหรือห้องที่แดดส่องมาก เช่น ห้องนอน 12 ตารางเมตร ต้องการประมาณ 7,200 BTU จึงเลือกแอร์ 9,000 BTU ถ้ามีคนอยู่หลายคน หน้าต่างบานใหญ่ หรือห้องอยู่ทิศตะวันตก ควรเผื่อเพิ่ม', article: 'btu-เท่าไหร่ถึงจะพอดี-airgo-protech-ช่วยเลือกขนาดแอร์ให้เหมาะกับห้องของคุณ' },
      { q: 'แอร์ Inverter กับแอร์ธรรมดาต่างกันอย่างไร?', a: 'แอร์ Inverter ปรับรอบคอมเพรสเซอร์ตามความเย็นที่ต้องการ จึงประหยัดไฟกว่า อุณหภูมิคงที่กว่า และเสียงเบากว่า ส่วนแอร์ธรรมดา (Fixed Speed) คอมเพรสเซอร์ทำงานรอบเดียวและตัดต่อเป็นช่วง', article: 'แอร์-inverter-vs-แอร์ธรรมดา-ต่างกันอย่างไร' },
      { q: 'ควรล้างแอร์บ่อยแค่ไหน?', a: 'แอร์บ้านควรล้างอย่างน้อยปีละ 2 ครั้ง หรือทุก 6 เดือน แอร์ที่ใช้งานหนัก เช่น สำนักงานหรือร้านอาหาร ทุก 3–4 เดือน และแอร์ในที่ฝุ่นมาก เช่น ใกล้ถนนหรือในโรงงาน ทุก 1–2 เดือน', article: 'แอร์จะสะอาด-ค่าไฟไม่ขาดใจ-ต้องล้างแอร์บ่อยแค่ไหนกันนะ' },
      { q: 'แอร์น้ำหยดเกิดจากอะไร?', a: 'สาเหตุที่พบบ่อยที่สุดคือท่อระบายน้ำอุดตัน นอกจากนี้อาจเกิดจากถาดรองน้ำทิ้งเต็ม ตัวเครื่องติดตั้งเอียง หรือฉนวนหุ้มท่อเสื่อม ถ้าล้างแผ่นกรองและตรวจท่อน้ำทิ้งแล้วยังไม่หาย ควรเรียกช่าง', article: 'แอร์น้ำหยด-airgo-protech-มีคำตอบ' },
      { q: 'แอร์เก่าควรเปลี่ยนเมื่อไร?', a: 'ควรพิจารณาเปลี่ยนเมื่อใช้งานเกิน 10 ปี ค่าไฟสูงขึ้นผิดปกติ ต้องเติมน้ำยาบ่อย เย็นช้า หรือมีเสียงดัง ให้ช่างตรวจสภาพก่อนตัดสินใจ', article: 'แอร์เก่า-เมื่อไหร่ควรเปลี่ยน' },
    ] },
  ]
}
