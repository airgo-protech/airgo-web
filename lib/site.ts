// Single source for company facts (NAP). Used by the header/footer, contact
// page, JSON-LD and llms.txt — keep them identical everywhere for local SEO.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.airgoprotech.com'

// Search engines may index the site only once it is served from SITE_URL's domain.
// On Vercel, VERCEL_PROJECT_PRODUCTION_URL is the project's production domain: the
// *.vercel.app name until a custom domain is attached. So the test site stays out
// of Google (no duplicate of the live Wix site) and opens up on the first deploy
// after airgoprotech.com is connected. Off Vercel (local) it is always indexable.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
export const INDEXABLE = !productionHost || new URL(SITE_URL).host === productionHost

// Service area: the whole country (installation crews and delivery nationwide).
export const SERVICE_AREA = { th: 'ทั่วประเทศไทย', en: 'Nationwide across Thailand' }
export const AREA_SERVED_LD = { '@type': 'Country', name: 'Thailand', alternateName: 'ประเทศไทย' } as const

export const company = {
  nameTh: 'บริษัท แอร์โก้ โปร-เทค จำกัด',
  nameEn: 'Airgo Pro-Tech Co., Ltd.',
  short: 'Airgo Pro-Tech',
  founded: 2009,
  address: {
    street: '77/24 ซอยรามอินทรา 40',
    subdistrict: 'แขวงนวลจันทร์',
    district: 'เขตบึงกุ่ม',
    province: 'กรุงเทพมหานคร',
    postalCode: '10230',
  },
  mapUrl: 'https://maps.app.goo.gl/gDLUtGwuW5THPb9s8',
  // The only public number (confirmed 2026-11-30); the old landline, fax and mobile numbers were retired.
  phone: '083-817-5550',
  // LINE Official Account — shown as the main chat CTA (mobile bar, contact page).
  lineId: '@119iitzf',
  email: 'airgo.thailand@gmail.com',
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
