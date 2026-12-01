'use client'
import { useActionState } from 'react'
import { saveProduct, type ProductState } from './actions'
import { ImageUploader } from '@/components/admin/ImageUploader'
import { SpecEditor, type EditorSpec } from '@/components/admin/SpecEditor'
import { inputCls, labelCls, SubmitButton } from '@/components/admin/ui'

type P = {
  id: string; slug: string; model: string; nameTh: string; nameEn: string; description: string; descriptionEn: string
  hidden: boolean; featured: boolean; inverter: boolean; solar: boolean; images: string[]; specs: EditorSpec[]
}
type Opt = { id: number; name: string }

export function ProductForm({ p, locked = false, brands, types, returnTo, brandId }: { p?: P; locked?: boolean; brands?: Opt[]; types?: Opt[]; returnTo?: string; brandId?: number }) {
  const [state, action] = useActionState<ProductState, FormData>(saveProduct.bind(null, p?.id ?? null), {})
  return (
    <form action={action} className="grid gap-6">
      {returnTo && <input type="hidden" name="return" value={returnTo} />}
      <section className="grid gap-4 rounded-2xl border border-rule bg-white p-5 sm:grid-cols-2">
        {!p && brands && types && (
          <>
            <label className={labelCls}>แบรนด์ *
              <select name="brandId" required className={inputCls} defaultValue={brandId ?? ''}>
                <option value="" disabled>เลือกแบรนด์</option>
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <label className={labelCls}>ประเภท *
              <select name="typeId" required className={inputCls} defaultValue="">
                <option value="" disabled>เลือกประเภท</option>
                {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
          </>
        )}
        <label className={labelCls}>รุ่น (Series) *<input name="model" required={!p} defaultValue={p?.model} disabled={locked} placeholder="เช่น FTKF-XV2S" className={inputCls} /></label>
        <span className="hidden sm:block" />
        <label className={labelCls}>ชื่อ (ไทย) *<input name="nameTh" required defaultValue={p?.nameTh} placeholder="เช่น เครื่องปรับอากาศติดผนัง อินเวอร์เตอร์" className={inputCls} /></label>
        <label className={labelCls}>ชื่อ (English)<input name="nameEn" defaultValue={p?.nameEn} placeholder="e.g. Wall Type Inverter" className={inputCls} /></label>
        <label className={`${labelCls} sm:col-span-2`}>คำอธิบาย (ไทย)<textarea name="description" rows={4} defaultValue={p?.description} className={inputCls} /></label>
        <label className={`${labelCls} sm:col-span-2`}>คำอธิบาย (English)<textarea name="descriptionEn" rows={4} defaultValue={p?.descriptionEn} className={inputCls} placeholder="เว้นว่างได้ ระบบสร้างข้อความสรุปจากรุ่นและขนาดให้" /></label>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm sm:col-span-2">
          <label className="flex items-center gap-2"><input type="checkbox" name="inverter" defaultChecked={p?.inverter} disabled={locked} className="accent-[var(--brand)]" /> Inverter</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="solar" defaultChecked={p?.solar} disabled={locked} className="accent-[var(--brand)]" /> Solar Hybrid</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={p?.featured} className="accent-[var(--brand)]" /> รุ่นแนะนำ</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="hidden" defaultChecked={p?.hidden} className="accent-[var(--brand)]" /> ซ่อนจากหน้าเว็บ</label>
        </div>
      </section>

      <section className="rounded-2xl border border-rule bg-white p-5">
        <h2 className="font-semibold text-heading">ขนาด สเปก และราคา</h2>
        <p className="mb-3 text-xs text-muted">1 คอลัมน์ = 1 ขนาด · เว้นช่องว่างได้ แถวที่ไม่มีข้อมูลจะไม่แสดงบนเว็บ · ราคาพร้อมติดตั้งเว้นว่าง = &quot;สอบถาม&quot;</p>
        <SpecEditor specs={p?.specs ?? []} techLocked={locked} />
      </section>

      <section className="grid gap-3 rounded-2xl border border-rule bg-white p-5">
        <h2 className="font-semibold text-heading">รูปสินค้า</h2>
        <ImageUploader name="images" initial={p?.images ?? []} folder="products" />
        <p className="text-xs text-muted">ใช้รูปพื้นหลังโปร่งใสหรือพื้นขาวจะดูดีที่สุด · รูปแรกคือรูปหลัก</p>
      </section>

      {state.error && <p role="alert" className="text-sm font-medium text-red-600">{state.error}</p>}
      <div className="flex gap-3">
        <SubmitButton>{p ? 'บันทึก' : 'เพิ่มสินค้า'}</SubmitButton>
        <a href={returnTo ?? (p ? `/products/${p.slug}` : '/products')} className="btn btn-ghost !py-2 text-sm">ยกเลิก</a>
        {p && <a href={`/products/${p.slug}`} className="ml-auto self-center text-sm text-muted hover:text-brand">ดูหน้าสินค้า →</a>}
      </div>
    </form>
  )
}
