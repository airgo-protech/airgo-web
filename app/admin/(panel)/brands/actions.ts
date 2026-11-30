'use server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { revalidatePublic } from '@/lib/revalidate'

export async function saveBrand(id: number, f: FormData) {
  await requireAdmin()
  const s = (k: string, max = 2000) => String(f.get(k) ?? '').trim().slice(0, max)
  await prisma.brand.update({
    where: { id },
    data: { tagline: s('tagline', 200), taglineEn: s('taglineEn', 200), description: s('description'), descriptionEn: s('descriptionEn'), featured: f.get('featured') === 'on' },
  })
  revalidatePublic()
  revalidatePath('/admin/brands')
}
