// Idempotent seed: upserts brands, Tasaki product types/products (from
// data/tasaki.json, exported from the tasaki.co.th catalog) and the project
// portfolio migrated from the old Wix site. Safe to re-run; it never deletes
// and never touches prices or leads.
import 'dotenv/config'
import { prisma } from '../lib/db'
import tasaki from '../data/tasaki.json'
import { projects } from '../data/projects'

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

async function main() {
  for (const b of brands) {
    await prisma.brand.upsert({ where: { slug: b.slug }, update: { logo: b.logo ?? '', taglineEn: b.taglineEn ?? '', descriptionEn: b.descriptionEn ?? '' }, create: b })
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

  for (const [i, p] of tasaki.products.entries()) {
    const data = {
      brandId: brand.id, typeId: typeIds.get(p.type)!, model: p.model, nameTh: p.nameTh, nameEn: p.nameEn,
      description: p.description, inverter: p.inverter, solar: p.solar, btu: p.btu, images: p.images, sortOrder: i,
    }
    const product = await prisma.product.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } })
    for (const s of p.specs) {
      const spec = { btu: s.btu, unitModel: s.unitModel, nominalCoolingBtu: s.nominalCoolingBtu, powerInputW: s.powerInputW,
        seer: s.seer, energyLabelStars: s.energyLabelStars }
      await prisma.productSpec.upsert({
        where: { productId_btu_unitModel: { productId: product.id, btu: s.btu, unitModel: s.unitModel } },
        update: spec, create: { productId: product.id, ...spec },
      })
    }
  }

  for (const [i, p] of projects.entries()) {
    await prisma.project.upsert({ where: { slug: p.slug }, update: { ...p, sortOrder: i }, create: { ...p, sortOrder: i } })
  }
  console.log(`seeded ${brands.length} brands, ${tasaki.products.length} products, ${projects.length} projects`)
}

main().catch((e) => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
