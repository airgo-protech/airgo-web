import Image from 'next/image'

// Variants for dark backgrounds, by brand slug: white / light marks on transparent.
// Midea (cyan) and Trane (red) read well on dark as they are.
export const DARK_LOGOS: Record<string, string> = {
  tasaki: '/brands/logos/tasaki-white.png',
  daikin: '/brands/logos/daikin-white.svg',
  samsung: '/brands/logos/samsung-white.svg',
  lg: '/brands/logos/lg-white.svg',
  midea: '/brands/logos/midea.svg',
  trane: '/brands/logos/trane.svg',
}

function Mark({ name, src, className = '' }: { name: string; src: string; className?: string }) {
  return <Image src={src} alt={name} fill sizes="200px" className={`object-contain ${className}`} unoptimized={src.endsWith('.svg')} />
}

/**
 * Brand mark. Pass `slug` to switch to the dark-background variant in dark
 * theme (put it on a `.logo-tile`, which is white in light and dark in dark).
 * Without `slug` the original mark is always used (for always-white tiles).
 */
export function BrandLogo({ name, logo, slug, className = '' }: { name: string; logo: string; slug?: string; className?: string }) {
  const dark = slug ? DARK_LOGOS[slug] : undefined
  return (
    <span className={`relative block ${className}`}>
      {logo ? (
        dark ? (
          <>
            <Mark name={name} src={logo} className="theme-light-only" />
            <Mark name={name} src={dark} className="theme-dark-only" />
          </>
        ) : <Mark name={name} src={logo} />
      ) : (
        <span className="grid h-full place-items-center text-xl font-bold text-heading">{name}</span>
      )}
    </span>
  )
}
