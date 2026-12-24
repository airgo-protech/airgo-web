// Single source for company facts (NAP). Used by the header/footer, contact
// page, JSON-LD and llms.txt — keep them identical everywhere for local SEO.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.airgoprotech.com'

// Search engines may index the site only once it is served from SITE_URL's domain.
// On Vercel, VERCEL_PROJECT_PRODUCTION_URL is the project's production domain: the
// *.vercel.app name until a custom domain is attached. So the test site stays out
// of Google (no duplicate of the live Wix site) and opens up on the first deploy
// after airgoprotech.com is connected. Vercel reports the shortest custom domain, so with
// both airgoprotech.com and www.airgoprotech.com attached it names the bare one: "www." is
// ignored in the comparison. Off Vercel (local) it is always indexable.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
const bareHost = (host: string) => host.replace(/^www\./, '')
export const INDEXABLE = !productionHost || bareHost(new URL(SITE_URL).host) === bareHost(productionHost)

// Service area: the whole country (installation crews and delivery nationwide).
export const SERVICE_AREA = { th: 'ทั่วประเทศไทย', en: 'Nationwide across Thailand' }
export const AREA_SERVED_LD = { '@type': 'Country', name: 'Thailand', alternateName: 'ประเทศไทย' } as const

export const company = {
  nameTh: 'บริษัท แอร์โก้ โปร-เทค จำกัด',
  nameEn: 'Airgo Pro-Tech Co., Ltd.',
  short: 'Airgo Pro-Tech',
  founded: 2009,
  address: {
    street: '77/24-25 ซอยรามอินทรา 40',
    subdistrict: 'แขวงนวลจันทร์',
    district: 'เขตบึงกุ่ม',
    province: 'กรุงเทพมหานคร',
    postalCode: '10230',
  },
  mapUrl: 'https://maps.app.goo.gl/gDLUtGwuW5THPb9s8',
  // Main number, used by every call button.
  phone: '083-817-5550',
  // Who answers the main number, shown beside it in contact details.
  phoneRole: {
    th: 'ฝ่ายขาย',
    en: 'Sales',
  },
  // Office landline (added 2026-12-24), listed above the main number in contact details.
  landline: '02-510-8340',
  landlineRole: { th: 'สำนักงาน', en: 'Office' },
  // LINE Official Account — shown as the main chat CTA (mobile bar, contact page).
  lineId: '@119iitzf',
  email: 'airgo.com@gmail.com',
  facebook: 'https://www.facebook.com/profile.php?id=61554461707637',
  hours: 'จันทร์–เสาร์ 08:00–17:00',
  certifications: ['ISO 9001:2015'],
}

export const fullAddress = (a = company.address) =>
  `${a.street} ${a.subdistrict} ${a.district} ${a.province} ${a.postalCode}`

export const telHref = (n: string) => `tel:${n.replace(/[^0-9+]/g, '')}`
// LINE add-friend link; the @ of an Official Account ID stays literal (line.me/R/ti/p/@xxxx).
export const lineHref = (id: string) =>
  `https://line.me/R/ti/p/${id.startsWith('@') ? '@' + encodeURIComponent(id.slice(1)) : encodeURIComponent(id)}`
