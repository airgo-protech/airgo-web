'use client'
import Image from 'next/image'
import { useState } from 'react'

// unoptimized: product pictures are small ready-made webp files (1200 px, about 30 KB), so they don't use up Vercel's image resizing quota.
export function Gallery({ images, alt, photoLabel }: { images: string[]; alt: string; photoLabel: string }) {
  const [i, setI] = useState(0)
  if (!images.length) return <div className="aspect-[4/3] rounded-3xl stage" />
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-rule stage">
        <Image unoptimized src={images[i]} alt={alt} fill preload={i === 0} sizes="(min-width:768px) 50vw, 100vw" className="object-contain p-6" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, n) => (
            <button key={src} type="button" onClick={() => setI(n)} aria-label={`${photoLabel} ${n + 1}`} aria-pressed={i === n}
              className={`relative aspect-square overflow-hidden rounded-xl border stage ${i === n ? 'border-brand ring-2 ring-brand/30' : 'border-rule'}`}>
              <Image unoptimized src={src} alt="" fill sizes="100px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
