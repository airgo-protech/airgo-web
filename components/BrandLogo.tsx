import Image from 'next/image'

// White, transparent-background marks for dark backgrounds (by brand slug).
export const DARK_LOGOS: Record<string, string> = { tasaki: '/brands/logos/tasaki-white.png' }

// Brand marks are drawn for white backgrounds, so the tile stays white in both themes.
export function BrandLogo({ name, logo, className = '' }: { name: string; logo: string; className?: string }) {
  return (
    <span className={`relative block ${className}`}>
      {logo ? (
        <Image src={logo} alt={name} fill sizes="200px" className="object-contain" unoptimized={logo.endsWith('.svg')} />
      ) : (
        <span className="grid h-full place-items-center text-xl font-bold text-[#15171c]">{name}</span>
      )}
    </span>
  )
}
