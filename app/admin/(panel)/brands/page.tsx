import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { BrandLogo } from '@/components/BrandLogo'
import { inputCls, labelCls, SubmitButton } from '@/components/admin/ui'
import { saveBrand } from './actions'
import Link from 'next/link'
import { safeReturn } from '@/lib/safeReturn'

export const metadata = { title: 'แบรนด์' }

export default async function BrandsAdmin({ searchParams }: { searchParams: Promise<{ return?: string }> }) {
  await requireAdmin()
  const returnTo = safeReturn((await searchParams).return)
  const brands = await prisma.brand.findMany({ orderBy: { sortOrder: 'asc' }, include: { _count: { select: { products: true } } } })
  return (
    <div className="max-w-4xl">
      {returnTo && <Link href={returnTo} className="text-sm text-muted hover:text-brand">← กลับไปหน้าเว็บ</Link>}
      <h1 className="text-2xl font-bold text-heading">แบรนด์</h1>
      <p className="text-sm text-muted">ข้อความที่แสดงในหน้าแบรนด์ · &quot;แบรนด์หลัก&quot; จะถูกเน้นในหน้าแรก</p>
      <div className="mt-6 grid gap-4">
        {brands.map((b) => (
          <form key={b.id} id={b.slug} action={saveBrand.bind(null, b.id)} className="grid scroll-mt-6 gap-3 rounded-2xl border border-rule bg-white p-5 target:ring-2 target:ring-brand sm:grid-cols-2">
            <div className="flex items-center gap-4 sm:col-span-2">
              <BrandLogo name={b.name} logo={b.logo} className="h-10 w-32" />
              <p className="text-sm text-muted">{b._count.products} รุ่น</p>
              <label className="ml-auto flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={b.featured} className="accent-[var(--brand)]" /> แบรนด์หลัก</label>
            </div>
            <label className={labelCls}>สโลแกน (ไทย)<input name="tagline" defaultValue={b.tagline} className={inputCls} /></label>
            <label className={labelCls}>Tagline (English)<input name="taglineEn" defaultValue={b.taglineEn} className={inputCls} /></label>
            <label className={labelCls}>คำอธิบาย (ไทย)<textarea name="description" rows={3} defaultValue={b.description} className={inputCls} /></label>
            <label className={labelCls}>Description (English)<textarea name="descriptionEn" rows={3} defaultValue={b.descriptionEn} className={inputCls} /></label>
            <div className="sm:col-span-2"><SubmitButton>บันทึก {b.name}</SubmitButton></div>
          </form>
        ))}
      </div>
    </div>
  )
}
