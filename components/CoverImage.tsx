import Image from 'next/image'

// Article cover thumbnail: a square that the picture fills edge to edge (cropped
// to the centre), as the old Wix blog showed them. The article page itself still
// shows the whole cover uncropped.
export function CoverImage({ src, alt, sizes, preload = false, className = '' }: { src: string; alt: string; sizes: string; preload?: boolean; className?: string }) {
  return (
    <div className={`relative aspect-square overflow-hidden bg-surface ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} preload={preload} className="object-cover transition duration-500 group-hover:scale-[1.03]" />
    </div>
  )
}
