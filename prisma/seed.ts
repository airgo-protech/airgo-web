// Runs on every deploy (see package.json "build"). INSERT-ONLY: it adds brands,
// product types, Tasaki products (data/tasaki.json) and the Wix portfolio when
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
import { projects } from '../data/projects'
import articles from '../data/articles.json'

const brands: { slug: string; name: string; featured?: boolean; sortOrder: number; logo?: string; tagline: string; taglineEn?: string; description: string; descriptionEn?: string }[] = [
  { slug: 'tasaki', name: 'Tasaki', featured: true, sortOrder: 0, logo: '/brands/logos/tasaki.png',
    tagline: 'แอร์ไทยมาตรฐาน มอก. ผลิตในประเทศไทย อะไหล่พร้อม',
    taglineEn: 'Thai-made, TIS-certified, parts always in stock',
    descriptionEn: 'Tasaki is a Thai air-conditioning brand manufactured in Thailand, covering residential, commercial and project systems: wall mounted, ceiling/floor, cassette, ceiling concealed, floor standing and Solar Hybrid.',
    description: 'Tasaki แอร์แบรนด์ไทยที่ผลิตในประเทศไทย ครบทั้งแอร์บ้าน แอร์พาณิชย์ และระบบสำหรับงานโครงการ ตั้งแต่ติดผนัง ตั้ง/แขวน ฝังฝ้า ซ่อนในฝ้า ตู้ตั้งพื้น ไปจนถึง Solar Hybrid' },
  { slug: 'daikin', logo: '/brands/logos/daikin.svg', name: 'Daikin', sortOrder: 1, tagline: '', description: '' },
  { slug: 'samsung', logo: '/brands/logos/samsung.svg', name: 'Samsung', sortOrder: 2, tagline: '', description: '' },
  { slug: 'lg', logo: '/brands/logos/lg.svg', name: 'LG', sortOrder: 3, tagline: '', description: '' },
  { slug: 'midea', logo: '/brands/logos/midea.svg', name: 'Midea', sortOrder: 4, tagline: '', description: '' },
  { slug: 'trane', logo: '/brands/logos/trane.svg', name: 'Trane', sortOrder: 5, tagline: '', description: '' },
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
  }
  const brand = await prisma.brand.findUniqueOrThrow({ where: { slug: 'tasaki' } })

  const typeIds = new Map<string, number>()
  for (const [i, t] of tasaki.types.entries()) {
    const row = await prisma.productType.upsert({
      where: { slug: t.id },
      update: {},
      create: { slug: t.id, nameTh: t.nameTh, nameEn: t.nameEn, sortOrder: i },
    })
    typeIds.set(t.id, row.id)
  }

  let newProducts = 0
  for (const [i, p] of tasaki.products.entries()) {
    if (await prisma.product.findUnique({ where: { slug: p.slug }, select: { id: true } })) continue
    await prisma.product.create({
      data: {
        slug: p.slug, brandId: brand.id, typeId: typeIds.get(p.type)!, model: p.model, nameTh: p.nameTh, nameEn: p.nameEn,
        description: p.description, inverter: p.inverter, solar: p.solar, btu: p.btu, images: p.images, sortOrder: i,
        specs: {
          create: p.specs.map((s) => ({
            btu: s.btu, unitModel: s.unitModel, nominalCoolingBtu: s.nominalCoolingBtu, powerInputW: s.powerInputW,
            seer: s.seer, energyLabelStars: s.energyLabelStars,
          })),
        },
      },
    })
    newProducts++
  }

  // Full catalog specs (data/tasaki-specs.json, exported from tasaki.co.th).
  // Technical fields only — this never touches the admin's prices.
  let specRows = 0
  for (const [slug, rows] of Object.entries(tasakiSpecs as Record<string, Record<string, unknown>[]>)) {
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
      await prisma.project.create({ data: { ...p, images, sortOrder: i } })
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
