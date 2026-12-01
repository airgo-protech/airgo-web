'use client'
import { useActionState, useRef, useState } from 'react'
import { saveArticle, type ArticleState } from './actions'
import { uploadImage } from '../upload-action'
import { ImageUploader } from '@/components/admin/ImageUploader'
import { inputCls, labelCls, SubmitButton } from '@/components/admin/ui'

type A = { id: string; title: string; excerpt: string; body: string; cover: string; hidden: boolean; publishedAt: string }

export function ArticleForm({ a, returnTo }: { a?: A; returnTo?: string }) {
  const [state, action] = useActionState<ArticleState, FormData>(saveArticle.bind(null, a?.id ?? null), {})
  const body = useRef<HTMLTextAreaElement>(null)
  const [busy, setBusy] = useState(false)

  // Upload a photo and insert "![](url)" at the cursor.
  async function insertImage(file: File) {
    setBusy(true)
    try {
      const fd = new FormData(); fd.set('file', file); fd.set('folder', 'articles')
      const r = await uploadImage(fd)
      if (!r.url || !body.current) return alert(r.error ?? 'อัปโหลดไม่สำเร็จ')
      const el = body.current, at = el.selectionStart ?? el.value.length
      el.value = `${el.value.slice(0, at)}\n\n![](${r.url})\n\n${el.value.slice(at)}`.replace(/\n{3,}/g, '\n\n')
    } finally { setBusy(false) }
  }

  return (
    <form action={action} className="grid gap-6">
      {returnTo && <input type="hidden" name="return" value={returnTo} />}
      <section className="grid gap-4 rounded-2xl border border-rule bg-white p-5">
        <label className={labelCls}>ชื่อบทความ *<input name="title" required defaultValue={a?.title} className={inputCls} /></label>
        <label className={labelCls}>คำโปรย (แสดงในหน้ารวมและผลค้นหา Google)<textarea name="excerpt" rows={2} maxLength={300} defaultValue={a?.excerpt} className={inputCls} placeholder="เว้นว่างได้ ระบบตัดจากเนื้อหาให้" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelCls}>วันที่เผยแพร่<input name="publishedAt" type="date" defaultValue={(a?.publishedAt ?? new Date().toISOString()).slice(0, 10)} className={inputCls} /></label>
          <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" name="hidden" defaultChecked={a?.hidden} className="accent-[var(--brand)]" /> ซ่อนบทความนี้จากหน้าเว็บ</label>
        </div>
      </section>
      <section className="grid gap-3 rounded-2xl border border-rule bg-white p-5">
        <h2 className="font-semibold text-heading">รูปปก</h2>
        <ImageUploader name="cover" initial={a?.cover ? [a.cover] : []} folder="articles" />
        <p className="text-xs text-muted">ใช้รูปแรกเป็นรูปปก</p>
      </section>
      <section className="grid gap-3 rounded-2xl border border-rule bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-heading">เนื้อหา *</h2>
          <label className="cursor-pointer rounded-lg border border-dashed border-brand px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft">
            {busy ? 'กำลังอัปโหลด…' : '+ แทรกรูปตรงเคอร์เซอร์'}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) insertImage(file); e.target.value = '' }} />
          </label>
        </div>
        <textarea ref={body} name="body" required rows={22} defaultValue={a?.body} className={`${inputCls} font-mono text-[13px] leading-relaxed`} />
        <p className="text-xs text-muted">เว้นบรรทัดว่างระหว่างย่อหน้า · <code>## หัวข้อ</code> · <code>- รายการ</code> · <code>**ตัวหนา**</code> · รูปใช้ปุ่มแทรกรูป</p>
      </section>
      {state.error && <p role="alert" className="text-sm font-medium text-red-600">{state.error}</p>}
      <div className="flex gap-3"><SubmitButton>{a ? 'บันทึก' : 'เผยแพร่บทความ'}</SubmitButton><a href={returnTo ?? '/articles'} className="btn btn-ghost !py-2 text-sm">ยกเลิก</a></div>
    </form>
  )
}
