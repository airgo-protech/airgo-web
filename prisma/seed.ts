// Runs on every deploy (see package.json "build"). INSERT-ONLY: it adds brands,
// product types, catalogue products (data/tasaki.json, data/daikin.json) and the Wix portfolio when
// they're missing, and never overwrites existing rows — once the site is live,
// the admin (/admin) is the source of truth. It also fills two kinds of gaps:
//   • a brand with no logo, or a project with no photos (public/projects/<slug>-N.jpg)
//   • the first ADMIN account, from ADMIN_EMAIL / ADMIN_PASSWORD, when there are no users
import 'dotenv/config'
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { prisma } from '../lib/db'
import { hashPassword } from '../lib/password'
import tasaki from '../data/tasaki.json'
import tasakiSpecs from '../data/tasaki-specs.json'
import daikin from '../data/daikin.json'
import daikinSpecs from '../data/daikin-specs.json'
import samsung from '../data/samsung.json'
import samsungSpecs from '../data/samsung-specs.json'
import lg from '../data/lg.json'
import lgSpecs from '../data/lg-specs.json'
import trane from '../data/trane.json'
import traneSpecs from '../data/trane-specs.json'
import midea from '../data/midea.json'
import mideaSpecs from '../data/midea-specs.json'
import { projects } from '../data/projects'
import articles from '../data/articles.json'

const brands: { slug: string; name: string; featured?: boolean; sortOrder: number; logo?: string; tagline: string; taglineEn?: string; description: string; descriptionEn?: string }[] = [
  { slug: 'tasaki', name: 'Tasaki', featured: true, sortOrder: 1, logo: '/brands/logos/tasaki.png',
    tagline: 'แอร์ไทยมาตรฐาน มอก. ผลิตในประเทศไทย อะไหล่พร้อม',
    taglineEn: 'Thai-made, TIS-certified, parts always in stock',
    descriptionEn: 'Tasaki is a Thai air-conditioning brand manufactured in Thailand, covering residential, commercial and project systems: wall mounted, ceiling/floor, cassette, ceiling concealed and floor standing.',
    description: 'Tasaki แอร์แบรนด์ไทยที่ผลิตในประเทศไทย ครบทั้งแอร์บ้าน แอร์พาณิชย์ และระบบสำหรับงานโครงการ ตั้งแต่ติดผนัง ตั้ง/แขวน ฝังฝ้า ซ่อนในฝ้า ไปจนถึงตู้ตั้งพื้น' },
  { slug: 'daikin', logo: '/brands/logos/daikin.svg', name: 'Daikin', sortOrder: 0,
    tagline: 'แอร์ญี่ปุ่น ผู้เชี่ยวชาญเครื่องปรับอากาศ ผลิตในประเทศไทย',
    taglineEn: "Japan's air-conditioning specialist, made in Thailand",
    description: 'Daikin ผู้เชี่ยวชาญด้านเครื่องปรับอากาศจากญี่ปุ่น ผลิตในประเทศไทย ครบทั้งแอร์บ้านติดผนังอินเวอร์เตอร์ และแอร์พาณิชย์ Sky Air แบบฝังฝ้ากระจายลมรอบทิศทาง แขวนใต้ฝ้า ต่อท่อลม และตู้ตั้งพื้น',
    descriptionEn: 'Daikin is a Japanese air-conditioning specialist with factories in Thailand, covering inverter wall-mounted room air conditioners and Sky Air commercial units: round flow cassette, ceiling suspended, ducted and floor standing.' },
  { slug: 'samsung', logo: '/brands/logos/samsung.svg', name: 'Samsung', sortOrder: 2,
    tagline: 'แอร์ WindFree เย็นสบายไม่มีลมปะทะ พร้อมระบบ AI',
    taglineEn: 'WindFree cooling without the draught, with AI control',
    description: 'Samsung แอร์ติดผนัง WindFree และ AI Inverter รุ่นปี 2025–2026 ควบคุมผ่าน SmartThings และแอร์พาณิชย์ AC5000B แบบฝังฝ้า 4 ทิศทาง ฝังฝ้า 360 องศา ฝังฝ้า 1 ทิศทาง แขวนใต้ฝ้า และต่อท่อลม',
    descriptionEn: 'Samsung WindFree and AI Inverter wall-mounted air conditioners (2025–2026 models) with SmartThings control, plus AC5000B commercial units: 4-way, 360 and 1-way cassettes, big ceiling and ducted.' },
  { slug: 'lg', logo: '/brands/logos/lg.svg', name: 'LG', sortOrder: 3,
    tagline: 'แอร์ DUALCOOL อินเวอร์เตอร์ ระบบ AI Air',
    taglineEn: 'DUALCOOL inverter air conditioners with AI Air',
    description: 'LG แอร์ติดผนังอินเวอร์เตอร์ DUALCOOL และ ARTCOOL ระบบ AI Air ปรับความเย็นอัตโนมัติ ลมนุ่ม Soft Air ควบคุมผ่านแอป ThinQ มีตั้งแต่รุ่นคุ้มค่าจนถึงรุ่นประหยัดไฟเบอร์ 5 ระดับ 5 ดาว',
    descriptionEn: 'LG DUALCOOL and ARTCOOL inverter wall-mounted air conditioners with AI Air, Soft Air and ThinQ app control, from value models to 5-star energy-label models.' },
  { slug: 'midea', logo: '/brands/logos/midea.svg', name: 'Midea', sortOrder: 4,
    tagline: 'แอร์อินเวอร์เตอร์คุ้มค่า ครบทุกขนาด',
    taglineEn: 'Value inverter air conditioners in every size',
    description: 'Midea แอร์ติดผนังอินเวอร์เตอร์ CELEST, CHIONE, NUMEN, mPRO EASY, ICY EASY, ECO EASY 2 และรุ่นธรรมดา TORNADO EASY พร้อมแอร์พาณิชย์ฝังฝ้า 4 ทิศทาง ตั้ง/แขวน ซ่อนในฝ้าต่อท่อลม และตู้ตั้งพื้น',
    descriptionEn: 'Midea CELEST, CHIONE, NUMEN, mPRO EASY, ICY EASY and ECO EASY 2 inverter wall-mounted units and the TORNADO EASY fixed-speed range, plus commercial 4-way cassette, ceiling-floor, ducted and floor-standing units.' },
  { slug: 'trane', logo: '/brands/logos/trane.svg', name: 'Trane', sortOrder: 5,
    tagline: 'แอร์แบรนด์อเมริกัน สำหรับงานบ้านและงานพาณิชย์',
    taglineEn: 'American air-conditioning brand for homes and commercial spaces',
    description: 'Trane แอร์ติดผนัง Eternity อินเวอร์เตอร์และระบบธรรมดา และแอร์พาณิชย์ Harmony Inverter ฝังฝ้ารอบทิศทาง ฝังฝ้า 1 ทิศทาง ตั้ง/แขวน รวมถึงแอร์ซ่อนใต้ฝ้า Invisible และตู้ตั้งพื้น Yukon รับประกันคอมเพรสเซอร์นาน 7–12 ปี',
    descriptionEn: 'Trane Eternity inverter and fixed-speed wall-mounted units, Harmony Inverter round-flow cassette, one-way cassette and ceiling-floor units, Invisible concealed units and Yukon floor-standing units, with 7–12 year compressor warranties.' },
]

// Portfolio photos saved from the Wix site: public/projects/<slug>-<n>.jpg, in numeric order.
function photosFor(slug: string, files: string[]) {
  const prefix = `${slug}-`
  return files
    .filter((f) => f.startsWith(prefix) && /^\d+\.(jpe?g|png|webp)$/i.test(f.slice(prefix.length)))
    .sort((a, b) => parseInt(a.slice(prefix.length), 10) - parseInt(b.slice(prefix.length), 10))
    .map((f) => `/projects/${f}`)
}

async function main() {
  for (const b of brands) {
    await prisma.brand.upsert({ where: { slug: b.slug }, update: {}, create: b })
    if (b.logo) await prisma.brand.updateMany({ where: { slug: b.slug, logo: '' }, data: { logo: b.logo } })
    // brands created empty before their copy was written get it once (never overwrites admin text)
    if (b.tagline) await prisma.brand.updateMany({ where: { slug: b.slug, tagline: '', description: '' }, data: { tagline: b.tagline, taglineEn: b.taglineEn ?? '', description: b.description, descriptionEn: b.descriptionEn ?? '' } })
  }

  const typeIds = new Map<string, number>()
  for (const [i, t] of [...tasaki.types, ...daikin.types].entries()) {
    const row = await prisma.productType.upsert({
      where: { slug: t.id },
      update: {},
      create: { slug: t.id, nameTh: t.nameTh, nameEn: t.nameEn, sortOrder: i },
    })
    typeIds.set(t.id, row.id)
  }

  let newProducts = 0
  const catalogues = [{ brand: 'tasaki', products: tasaki.products }, { brand: 'daikin', products: daikin.products }, { brand: 'samsung', products: samsung.products }, { brand: 'lg', products: lg.products }, { brand: 'trane', products: trane.products }, { brand: 'midea', products: midea.products }]
  for (const c of catalogues) {
    const brand = await prisma.brand.findUniqueOrThrow({ where: { slug: c.brand } })
    for (const [i, p] of (c.products as { slug: string; type: string; model: string; nameTh: string; nameEn: string; description: string; inverter: boolean; btu: number[]; images: string[] }[]).entries()) {
      if (await prisma.product.findUnique({ where: { slug: p.slug }, select: { id: true } })) continue
      await prisma.product.create({
        data: {
          slug: p.slug, brandId: brand.id, typeId: typeIds.get(p.type)!, model: p.model, nameTh: p.nameTh, nameEn: p.nameEn,
          description: p.description, inverter: p.inverter, btu: p.btu, images: p.images, sortOrder: i,
        },
      })
      newProducts++
    }
  }

  // Full catalog specs (data/<brand>-specs.json, exported from the maker's site:
  // tasaki.co.th, daikin.co.th, samsung.com/th, lg.com/th, Trane Thailand spec catalogs; midea.com/th gives only
  // sizes and model codes, so Midea's technical fields stay editable in the admin). Technical fields only — never the admin's prices.
  let specRows = 0
  for (const [slug, rows] of Object.entries({ ...tasakiSpecs, ...daikinSpecs, ...samsungSpecs, ...lgSpecs, ...traneSpecs, ...mideaSpecs } as Record<string, Record<string, unknown>[]>)) {
    const product = await prisma.product.findUnique({ where: { slug }, select: { id: true } })
    if (!product) continue
    for (const row of rows) {
      const { btu, unitModel, ...tech } = row as { btu: number; unitModel: string } & Record<string, unknown>
      await prisma.productSpec.upsert({
        where: { productId_btu_unitModel: { productId: product.id, btu, unitModel } },
        update: tech,
        create: { productId: product.id, btu, unitModel, ...tech },
      })
      specRows++
    }
  }

  let files: string[] = []
  try { files = readdirSync(path.join(process.cwd(), 'public', 'projects')) } catch {}
  let newProjects = 0
  for (const [i, p] of projects.entries()) {
    const images = p.images.length ? p.images : photosFor(p.slug, files)
    const existing = await prisma.project.findUnique({ where: { slug: p.slug }, select: { images: true } })
    if (!existing) {
      await prisma.project.create({ data: { ...p, images, sortOrder: p.sortOrder ?? i } })
      newProjects++
    } else if (!existing.images.length && images.length) {
      await prisma.project.update({ where: { slug: p.slug }, data: { images } })
    }
  }

  // Articles migrated from the old Wix blog (insert-only, like everything else).
  let newArticles = 0
  for (const a of articles) {
    if (await prisma.article.findUnique({ where: { slug: a.slug }, select: { id: true } })) continue
    await prisma.article.create({
      data: { slug: a.slug, title: a.title, excerpt: a.excerpt, body: a.body, cover: a.cover, wixPath: `/post/${a.wixSlug}`, publishedAt: a.publishedAt ? new Date(a.publishedAt) : new Date() },
    })
    newArticles++
  }

  // First admin account: set ADMIN_EMAIL / ADMIN_PASSWORD (and optionally ADMIN_NAME) in Vercel and deploy once.
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD
  if (email && password && (await prisma.adminUser.count()) === 0) {
    if (password.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters')
    await prisma.adminUser.create({
      data: { email, name: process.env.ADMIN_NAME?.trim() || 'Admin', role: 'ADMIN', passwordHash: await hashPassword(password) },
    })
    console.log(`seed: created first admin ${email}`)
  }
  console.log(`seed: +${newProducts} products, +${newProjects} projects, +${newArticles} articles, ${specRows} spec rows synced (prices and admin edits untouched)`)
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
