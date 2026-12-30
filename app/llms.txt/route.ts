import { prisma } from '@/lib/db'
import { SITE_URL, SERVICE_AREA, company, fullAddress } from '@/lib/site'
import { getIndexedSizePages, sizePath } from '@/lib/btu'
import { defaultBtu, productPath } from '@/lib/productPath'
import { CATALOG_OPEN, SHOW_PRICES, SHOW_OFFER_NOTES } from '@/lib/catalogOpen'
import { getDict, shortType } from '@/lib/i18n'
import { getFaq } from '@/lib/faq'
import { btuRange } from '@/lib/catalog'

export const revalidate = 3600

/** Retail price of each size, the cheapest unit when a size has several: "9,000 BTU ฿9,370". Empty while prices are not shown. */
const retail = (specs: { btu: number; pricePublic: number | null }[]) =>
  specs.filter((s, i) => SHOW_PRICES && s.pricePublic != null && specs.findIndex((x) => x.btu === s.btu && x.pricePublic != null) === i)
    .map((s) => `${s.btu.toLocaleString('en-US')} BTU ฿${s.pricePublic!.toLocaleString('en-US')}`).join(', ')

// llms.txt: a plain-text map of the site for AI assistants / AI search.
export async function GET() {
  const [brands, products, projects, articles, sizes, types] = await Promise.all([
    prisma.brand.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.product.findMany({ where: { hidden: false }, orderBy: [{ brand: { sortOrder: 'asc' } }, { sortOrder: 'asc' }], include: { brand: true, type: true, specs: { select: { btu: true, pricePublic: true }, orderBy: [{ btu: 'asc' }, { pricePublic: 'asc' }] } } }),
    prisma.project.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.article.findMany({ where: { hidden: false }, orderBy: { publishedAt: 'desc' }, select: { slug: true, title: true } }),
    getIndexedSizePages(),
    prisma.productType.findMany(),
  ])
  const typeName = (slug: string) => shortType('th', types.find((t) => t.slug === slug)?.nameTh ?? '', '')
  const lines = [
    `# ${company.nameTh} (${company.nameEn})`,
    '',
    `> ตัวแทนจำหน่ายและติดตั้งเครื่องปรับอากาศ ${brands.map((b) => b.name).join(', ')} รับงานประมูล งานราชการ หอพัก โรงงาน และอาคาร ติดตั้งงานพรีเมียม และขายราคาส่งให้ผู้รับเหมารายย่อย ให้บริการ${SERVICE_AREA.th} (ทุกงานเสนอราคาตามหน้างาน) ก่อตั้งปี ${company.founded} มาตรฐาน ${company.certifications.join(', ')}`,
    '',
    `- พื้นที่ให้บริการ: ${SERVICE_AREA.th} (${SERVICE_AREA.en})`,
    `- ที่อยู่: ${fullAddress()}`,
    `- โทร: ${company.landline} (${company.landlineRole.th}), ${company.phone} (${company.phoneRole.th})`,
    ...(company.lineId ? [`- LINE: ${company.lineId}`] : []),
    `- อีเมล: ${company.email}`,
    `- เวลาทำการ: ${company.hours}`,
    ...(SHOW_OFFER_NOTES ? [`- ${getDict('th').install.price} ${getDict('th').install.promise}`] : []),
    '',
    '## หน้าหลัก',
    ...(CATALOG_OPEN ? [`- [สินค้า](${SITE_URL}/products): แอร์ทุกรุ่น พร้อมติดตั้งหรือไม่รวมติดตั้ง`] : []),
    `- [งานโครงการ](${SITE_URL}/project-work): ติดตั้งแอร์งานโครงการภาครัฐและเอกชน`,
    `- [ผลงาน](${SITE_URL}/projects): ผลงานที่ผ่านมา`,
    `- [คำถามที่พบบ่อย](${SITE_URL}/faq)`,
    `- [ติดต่อ / ขอใบเสนอราคา](${SITE_URL}/contact)`,
    `- English version: ${SITE_URL}/en (all pages are also available in English under /en/...)`,
    '',
    ...(CATALOG_OPEN ? [
      `## ${SHOW_PRICES ? 'ราคาแอร์' : 'แอร์'}ตามแบรนด์ ชนิด และขนาด BTU`,
      ...sizes.map((x) => `- [${SHOW_PRICES ? 'ราคาแอร์' : 'แอร์'} ${[x.brandName, typeName(x.type), x.system === 'fixspeed' ? 'Fix Speed' : x.system && 'Inverter', x.size].filter(Boolean).join(' ')} BTU](${SITE_URL}${sizePath(x)})`),
      '',
      '## รุ่นแอร์',
      'ตัวเลขท้ายลิงก์คือขนาด BTU เปลี่ยนเป็นขนาดอื่นของรุ่นนั้นเพื่อเปิด' + (SHOW_PRICES ? 'ราคาและ' : '') + 'สเปกของขนาดนั้น',
      '',
      ...products.map((p) => `- [${p.brand.name} ${p.model}](${SITE_URL}${productPath(p, defaultBtu(p.specs))}): ${p.nameTh} ${btuRange(p.btu)}${retail(p.specs) && ` | ราคาขายปลีก: ${retail(p.specs)}`}`),
      '',
    ] : []),
    '## คำถามที่พบบ่อย',
    ...getFaq('th').flatMap((g) => g.items).map((x) => `- ${x.q} ${x.a}`),
    '',
    '## ผลงานตัวอย่าง',
    ...projects.map((p) => `- ${p.title}: ${p.summary}`),
    '',
    '## บทความ',
    ...articles.map((a) => `- [${a.title}](${SITE_URL}/articles/${encodeURIComponent(a.slug)})`),
  ]
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
