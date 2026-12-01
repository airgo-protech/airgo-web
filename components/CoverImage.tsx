import Image from 'next/image'

// Shows the whole picture (text-heavy square graphics and wide photos alike)
// inside a fixed frame: the image itself is contained, and a blurred, zoomed
// copy of it fills the remaining space so the card never shows empty bars.
export function CoverImage({ src, alt, sizes, priority = false, className = '' }: { src: string; alt: string; sizes: string; priority?: boolean; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-surface ${className}`}>
      <Image src={src} alt="" aria-hidden fill sizes="64px" className="scale-125 object-cover opacity-60 blur-2xl" />
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-contain transition duration-500 group-hover:scale-[1.03]" />
    </div>
  )
}
