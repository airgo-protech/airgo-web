'use client'
import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

// Portfolio card photo + full-screen gallery. Only the cover loads with the page;
// the rest load when the gallery opens. Photos are shown whole (object-contain)
// so the AIRGO PRO-TECH band in the corner of every photo is never cropped.
export function ProjectGallery({ images, title, labels }: { images: string[]; title: string; labels: { photos: string; viewAll: string; close: string; prev: string; next: string } }) {
  const [open, setOpen] = useState<number | null>(null)
  const touchX = useRef<number | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const step = useCallback((d: number) => setOpen((i) => (i == null ? i : (i + d + images.length) % images.length)), [images.length])

  useEffect(() => {
    if (open == null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow }
  }, [open, close, step])

  if (!images.length) return null
  return (
    <>
      {/* 4:3 cover, cropped from the top-right corner: square photos lose only the
          bottom, landscape ones only the left — the AIRGO band (top-right) always stays */}
      <button type="button" onClick={() => setOpen(0)} className="group relative block aspect-[4/3] w-full overflow-hidden bg-surface" aria-label={`${labels.viewAll}: ${title}`}>
        <Image src={images[0]} alt={title} fill sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" className="object-cover object-right-top transition duration-500 group-hover:scale-[1.03]" />
        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-5-5L5 21" /></svg>
            {images.length} {labels.photos}
          </span>
        )}
      </button>

      {/* album strip: small, lazy-loaded thumbnails (only fetched when the card scrolls into view) */}
      {images.length > 1 && (
        /* thumbnails share the full width whatever their count (2, 3 or 4) */
        <div className="flex h-20 gap-1 bg-card p-1 sm:h-[4.5rem]">
          {images.slice(1, 5).map((src, n) => {
            const i = n + 1
            const more = i === 4 && images.length > 5 ? images.length - 5 : 0
            return (
              <button key={src} type="button" onClick={() => setOpen(i)} aria-label={`${labels.viewAll} ${i + 1}/${images.length}`}
                className="group relative min-w-0 flex-1 overflow-hidden rounded-md bg-surface">
                <Image src={src} alt="" fill sizes="120px" loading="lazy" className="object-cover object-right-top transition duration-300 group-hover:scale-105" />
                {more > 0 && <span className="absolute inset-0 grid place-items-center bg-black/55 text-sm font-semibold text-white">+{more}</span>}
              </button>
            )
          })}
        </div>
      )}

      {open != null && (
        <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[60] flex flex-col bg-black" onClick={close}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => { if (touchX.current == null) return; const dx = e.changedTouches[0].clientX - touchX.current; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); touchX.current = null }}>
          <div className="flex items-center justify-between gap-3 px-4 py-3 text-white" onClick={(e) => e.stopPropagation()}>
            <p className="truncate text-sm font-medium">{title} <span className="text-white/60">· {open + 1}/{images.length}</span></p>
            <button type="button" onClick={close} aria-label={labels.close} className="grid size-10 place-items-center rounded-full bg-white/10 text-xl hover:bg-white/20">✕</button>
          </div>
          <div className="relative min-h-0 flex-1">
            <Image key={images[open]} src={images[open]} alt={`${title} ${open + 1}`} fill sizes="100vw" className="object-contain" loading="eager" onClick={(e) => e.stopPropagation()} />
            {images.length > 1 && (
              <>
                <button type="button" onClick={(e) => { e.stopPropagation(); step(-1) }} aria-label={labels.prev} className="absolute left-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/25 md:left-6">‹</button>
                <button type="button" onClick={(e) => { e.stopPropagation(); step(1) }} aria-label={labels.next} className="absolute right-2 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/25 md:right-6">›</button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex justify-center gap-2 overflow-x-auto px-4 py-3" onClick={(e) => e.stopPropagation()}>
              {images.map((src, i) => (
                <button key={src} type="button" onClick={() => setOpen(i)} aria-label={`${i + 1}`} aria-current={i === open}
                  className={`relative size-14 shrink-0 overflow-hidden rounded-lg ring-2 transition ${i === open ? 'ring-white' : 'opacity-50 ring-transparent hover:opacity-90'}`}>
                  <Image src={src} alt="" fill sizes="56px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
