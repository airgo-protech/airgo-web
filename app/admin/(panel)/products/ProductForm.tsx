'use client'
import { useActionState } from 'react'
import { saveProduct, type ProductState } from './actions'
import { ImageUploader } from '@/components/admin/ImageUploader'
import { inputCls, labelCls, SubmitButton } from '@/components/admin/ui'

type Spec = { id: string; btu: number; unitModel: string; priceInstalled: number | null; priceUnitOnly: number | null; priceWholesale: number | null }
type P = { id: string; slug: string; model: string; nameTh: string; nameEn: string; description: string; descriptionEn: string; hidden: boolean; featured: boolean; images: string[]; specs: Spec[] }

const money = 'w-full rounded-lg border border-rule bg-white px-2 py-1.5 text-right text-sm outline-none focus:border-brand'

export function ProductForm({ p }: { p: P }) {
  const [state, action] = useActionState<ProductState, FormData>(saveProduct.bind(null, p.id), {})
  return (
    <form action={action} className="grid gap-6">
      <section className="grid gap-4 rounded-2xl border border-rule bg-white p-5 sm:grid-cols-2">
        <label className={labelCls}>ชื่อ (ไทย) *<input name="nameTh" required defaultValue={p.nameTh} className={inputCls} /></label>
        <label className={labelCls}>ชื่อ (English)<input name="nameEn" defaultValue={p.nameEn} className={inputCls} /></label>
        <label className={`${labelCls} sm:col-span-2`}>คำอธิบาย (ไทย)<textarea name="description" rows={4} defaultValue={p.description} className={inputCls} /></label>
        <label className={`${labelCls} sm:col-span-2`}>คำอธิบาย (English)<textarea name="descriptionEn" rows={4} defaultValue={p.descriptionEn} className={inputCls} placeholder="เว้นว่างได้ ระบบสร้างข้อความสรุปจากรุ่นและขนาดให้" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="hidden" defaultChecked={p.hidden} className="accent-[var(--brand)]" /> ซ่อนรุ่นนี้จากหน้าเว็บ</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={p.featured} className="accent-[var(--brand)]" /> รุ่นแนะนำ</label>
      </section>
      <section className="rounded-2xl border border-rule bg-white p-5">
        <h2 className="font-semibold text-heading">ราคา (บาท / ชุด)</h2>
        <p className="text-xs text-muted">เว้นว่าง = แสดง &quot;สอบถาม&quot; · ราคาพร้อมติดตั้งแสดงบนเว็บ · ไม่รวมติดตั้งและราคาส่งเห็นเฉพาะทีม</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-muted"><tr><th className="py-2">ขนาด</th><th className="py-2">รุ่น</th><th className="py-2">พร้อมติดตั้ง (บนเว็บ)</th><th className="py-2">ไม่รวมติดตั้ง</th><th className="py-2">ราคาส่ง</th></tr></thead>
            <tbody>
              {p.specs.map((s) => (
                <tr key={s.id} className="border-t border-rule">
                  <td className="py-2 pr-3 font-semibold">{s.btu.toLocaleString()} BTU</td>
                  <td className="py-2 pr-3 text-xs text-muted">{s.unitModel}</td>
                  <td className="py-2 pr-2"><input name={`installed_${s.id}`} inputMode="numeric" defaultValue={s.priceInstalled ?? ''} className={money} /></td>
                  <td className="py-2 pr-2"><input name={`unit_${s.id}`} inputMode="numeric" defaultValue={s.priceUnitOnly ?? ''} className={money} /></td>
                  <td className="py-2"><input name={`wholesale_${s.id}`} inputMode="numeric" defaultValue={s.priceWholesale ?? ''} className={money} /></td>
                </tr>
              ))}
              {p.specs.length === 0 && <tr><td colSpan={5} className="py-3 text-muted">รุ่นนี้ยังไม่มีตารางขนาด</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      <section className="grid gap-3 rounded-2xl border border-rule bg-white p-5">
        <h2 className="font-semibold text-heading">รูปสินค้า</h2>
        <ImageUploader name="images" initial={p.images} folder="products" />
      </section>
      {state.error && <p role="alert" className="text-sm font-medium text-red-600">{state.error}</p>}
      <div className="flex gap-3"><SubmitButton>บันทึก</SubmitButton><a href="/admin/products" className="btn btn-ghost !py-2 text-sm">ยกเลิก</a><a href={`/products/${p.slug}`} target="_blank" className="ml-auto self-center text-sm text-muted hover:text-brand">ดูหน้าสินค้า ↗</a></div>
    </form>
  )
}
