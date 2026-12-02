'use server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { audit } from '@/lib/audit'
import { revalidatePublic } from '@/lib/revalidate'

export async function saveBrand(id: number, f: FormData) {
  const me = await requireAdmin()
  const s = (k: string, max = 2000) => String(f.get(k) ?? '').trim().slice(0, max)
  const brand = await prisma.brand.update({
    where: { id },
    data: { tagline: s('tagline', 200), taglineEn: s('taglineEn', 200), description: s('description'), descriptionEn: s('descriptionEn'), featured: f.get('featured') === 'on' },
  })
  await audit(me, 'update', 'brand', id, brand.name)
  revalidatePublic()
  revalidatePath('/admin/brands')
}
