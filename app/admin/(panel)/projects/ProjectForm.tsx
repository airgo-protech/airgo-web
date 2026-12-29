'use client'
import { useActionState } from 'react'
import { saveProject, type ProjectState } from './actions'
import { ImageUploader } from '@/components/admin/ImageUploader'
import { inputCls, labelCls, SubmitButton } from '@/components/admin/ui'

type P = { id: string; title: string; titleEn: string; client: string; sector: string; brandName: string; unitType: string; units: number | null; yearBe: number | null; summary: string; summaryEn: string; images: string[] }

export function ProjectForm({ project, returnTo }: { project?: P; returnTo?: string }) {
  const [state, action] = useActionState<ProjectState, FormData>(saveProject.bind(null, project?.id ?? null), {})
  const p = project
  return (
    <form action={action} className="grid gap-6">
      {returnTo && <input type="hidden" name="return" value={returnTo} />}
      <section className="grid gap-4 rounded-2xl border border-rule bg-white p-5">
        <h2 className="font-semibold text-heading">รูปผลงาน</h2>
        <ImageUploader name="images" initial={p?.images ?? []} folder="projects" />
        <p className="text-xs text-muted">รูปแรกคือรูปปก · ระบบย่อรูปและลบข้อมูลพิกัด GPS ให้อัตโนมัติ</p>
      </section>
      <section className="grid gap-4 rounded-2xl border border-rule bg-white p-5 sm:grid-cols-2">
        <label className={`${labelCls} sm:col-span-2`}>ชื่อผลงาน (ไทย) *<input name="title" required defaultValue={p?.title} className={inputCls} placeholder="เช่น โรงพยาบาลศิริราช" /></label>
        <label className={`${labelCls} sm:col-span-2`}>ชื่อผลงาน (English)<input name="titleEn" defaultValue={p?.titleEn} className={inputCls} placeholder="e.g. Siriraj Hospital" /></label>
        <label className={labelCls}>ลูกค้า / หน่วยงาน<input name="client" defaultValue={p?.client} className={inputCls} /></label>
        <label className={labelCls}>ประเภทลูกค้า *
          <select name="sector" required defaultValue={p?.sector ?? 'GOVERNMENT'} className={inputCls}>
            <option value="GOVERNMENT">ภาครัฐ / รัฐวิสาหกิจ</option>
            <option value="PRIVATE">เอกชน</option>
            <option value="RESIDENTIAL">บ้านพักอาศัย</option>
          </select>
        </label>
        <label className={labelCls}>แบรนด์แอร์
          <input name="brandName" list="brands" defaultValue={p?.brandName} className={inputCls} />
          <datalist id="brands">{['Daikin', 'Tasaki', 'Samsung', 'LG', 'Midea', 'Trane'].map((b) => <option key={b} value={b} />)}</datalist>
        </label>
        <label className={labelCls}>ชนิด / ขนาด<input name="unitType" defaultValue={p?.unitType} className={inputCls} placeholder="เช่น VRF, Inverter, 13,000–60,000 BTU" /></label>
        <label className={labelCls}>จำนวนเครื่อง<input name="units" type="number" min={1} defaultValue={p?.units ?? ''} className={inputCls} /></label>
        <label className={labelCls}>ปี พ.ศ. ที่ทำงาน<input name="yearBe" type="number" min={2500} max={2600} defaultValue={p?.yearBe ?? ''} className={inputCls} placeholder="เช่น 2566 · ไม่ทราบให้เว้นว่าง" /></label>
        <label className={`${labelCls} sm:col-span-2`}>รายละเอียด (ไทย)<textarea name="summary" rows={3} defaultValue={p?.summary} className={inputCls} /></label>
        <label className={`${labelCls} sm:col-span-2`}>รายละเอียด (English)<textarea name="summaryEn" rows={3} defaultValue={p?.summaryEn} className={inputCls} /></label>
      </section>
      {state.error && <p role="alert" className="text-sm font-medium text-red-600">{state.error}</p>}
      <div className="flex gap-3"><SubmitButton>{p ? 'บันทึก' : 'เพิ่มผลงาน'}</SubmitButton><a href={returnTo ?? '/projects'} className="btn btn-ghost !py-2 text-sm">ยกเลิก</a></div>
    </form>
  )
}
