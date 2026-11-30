'use client'
import { useRef, useState } from 'react'
import { uploadImage } from '@/app/admin/(panel)/upload-action'

// Resize in the browser before upload: phone photos are 3–8 MB, Vercel functions
// accept 4.5 MB per request. 1920 px WebP ≈ 300–600 KB.
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, 1920 / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/webp', 0.85))
}

export function ImageUploader({ name, initial, folder }: { name: string; initial: string[]; folder: string }) {
  const [urls, setUrls] = useState(initial)
  const [busy, setBusy] = useState(0)
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  async function add(files: FileList | null) {
    if (!files?.length) return
    setError('')
    for (const file of Array.from(files)) {
      setBusy((n) => n + 1)
      try {
        let blob: Blob = file
        try { blob = await shrink(file) } catch { /* e.g. HEIC on Chrome: send as-is, server converts */ }
        const fd = new FormData()
        fd.set('file', new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: blob.type || file.type }))
        fd.set('folder', folder)
        const r = await uploadImage(fd)
        if (r.url) setUrls((u) => [...u, r.url!])
        else setError(r.error ?? 'อัปโหลดไม่สำเร็จ')
      } catch {
        setError(`อัปโหลด ${file.name} ไม่สำเร็จ`)
      } finally {
        setBusy((n) => n - 1)
      }
    }
    if (input.current) input.current.value = ''
  }

  const move = (i: number, d: number) => setUrls((u) => {
    const j = i + d
    if (j < 0 || j >= u.length) return u
    const c = [...u]; [c[i], c[j]] = [c[j], c[i]]; return c
  })

  return (
    <div>
      {urls.map((u) => <input key={u} type="hidden" name={name} value={u} />)}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {urls.map((u, i) => (
          <figure key={u} className="overflow-hidden rounded-xl border border-rule bg-white">
            <div className="relative aspect-[4/3] bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt="" className="h-full w-full object-cover" />
              {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">รูปปก</span>}
            </div>
            <figcaption className="flex items-center justify-between gap-1 p-1.5 text-xs">
              <span className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded px-2 py-1 hover:bg-surface disabled:opacity-30" aria-label="เลื่อนซ้าย">←</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === urls.length - 1} className="rounded px-2 py-1 hover:bg-surface disabled:opacity-30" aria-label="เลื่อนขวา">→</button>
                {i > 0 && <button type="button" onClick={() => setUrls((x) => [u, ...x.filter((y) => y !== u)])} className="rounded px-2 py-1 hover:bg-surface">ตั้งเป็นปก</button>}
              </span>
              <button type="button" onClick={() => setUrls((x) => x.filter((y) => y !== u))} className="rounded px-2 py-1 text-red-600 hover:bg-red-50">ลบ</button>
            </figcaption>
          </figure>
        ))}
        <label className="grid aspect-[4/3] cursor-pointer place-items-center rounded-xl border-2 border-dashed border-rule bg-white text-center text-sm text-muted hover:border-brand hover:text-brand">
          <span>{busy ? `กำลังอัปโหลด ${busy} รูป…` : <>+ เพิ่มรูป<br /><span className="text-xs">เลือกได้หลายรูป</span></>}</span>
          <input ref={input} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => add(e.target.files)} />
        </label>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  )
}
