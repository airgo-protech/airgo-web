'use client'
import Image from 'next/image'
import { useState } from 'react'

export function Gallery({ images, alt, photoLabel }: { images: string[]; alt: string; photoLabel: string }) {
  const [i, setI] = useState(0)
  if (!images.length) return <div className="aspect-[4/3] rounded-3xl bg-img" />
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-rule bg-img">
        <Image src={images[i]} alt={alt} fill priority={i === 0} sizes="(min-width:768px) 50vw, 100vw" className="object-contain p-6" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, n) => (
            <button key={src} type="button" onClick={() => setI(n)} aria-label={`${photoLabel} ${n + 1}`} aria-pressed={i === n}
              className={`relative aspect-square overflow-hidden rounded-xl border bg-img ${i === n ? 'border-brand ring-2 ring-brand/30' : 'border-rule'}`}>
              <Image src={src} alt="" fill sizes="100px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
