import { prisma } from '@/lib/db'
import { SITE_URL, SERVICE_AREA, company, fullAddress } from '@/lib/site'
import { btuRange } from '@/lib/catalog'

export const revalidate = 3600

// llms.txt: a plain-text map of the site for AI assistants / AI search.
export async function GET() {
  const [brands, products, projects, articles] = await Promise.all([
    prisma.brand.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.product.findMany({ where: { hidden: false }, orderBy: [{ brand: { sortOrder: 'asc' } }, { sortOrder: 'asc' }], include: { brand: true, type: true } }),
    prisma.project.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.article.findMany({ where: { hidden: false }, orderBy: { publishedAt: 'desc' }, select: { slug: true, title: true } }),
  ])
  const lines = [
    `# ${company.nameTh} (${company.nameEn})`,
    '',
    `> ตัวแทนจำหน่ายและติดตั้งเครื่องปรับอากาศ ${brands.map((b) => b.name).join(', ')} รับงานประมูล งานราชการ หอพัก โรงงาน และอาคาร ติดตั้งงานพรีเมียม และขายราคาส่งให้ผู้รับเหมารายย่อย ให้บริการ${SERVICE_AREA.th} (ทุกงานเสนอราคาตามหน้างาน) ก่อตั้งปี ${company.founded} มาตรฐาน ${company.certifications.join(', ')}`,
    '',
    `- พื้นที่ให้บริการ: ${SERVICE_AREA.th} (${SERVICE_AREA.en})`,
    `- ที่อยู่: ${fullAddress()}`,
    `- โทร: ${company.phone} (${company.phoneRole.th}), ${company.landline}`,
    ...(company.lineId ? [`- LINE: ${company.lineId}`] : []),
    `- อีเมล: ${company.email}`,
    `- เวลาทำการ: ${company.hours}`,
    '',
    '## หน้าหลัก',
    `- [สินค้า](${SITE_URL}/products): แอร์ทุกรุ่น พร้อมติดตั้งหรือไม่รวมติดตั้ง`,
    `- [งานโครงการ](${SITE_URL}/project-work): ติดตั้งแอร์งานโครงการภาครัฐและเอกชน`,
    `- [ผลงาน](${SITE_URL}/projects): ผลงานที่ผ่านมา`,
    `- [ติดต่อ / ขอใบเสนอราคา](${SITE_URL}/contact)`,
    `- English version: ${SITE_URL}/en (all pages are also available in English under /en/...)`,
    '',
    '## รุ่นแอร์',
    ...products.map((p) => `- [${p.brand.name} ${p.model}](${SITE_URL}/products/${p.slug}): ${p.nameTh} ${btuRange(p.btu)}`),
    '',
    '## ผลงานตัวอย่าง',
    ...projects.map((p) => `- ${p.title}: ${p.summary}`),
    '',
    '## บทความ',
    ...articles.map((a) => `- [${a.title}](${SITE_URL}/articles/${encodeURIComponent(a.slug)})`),
  ]
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
