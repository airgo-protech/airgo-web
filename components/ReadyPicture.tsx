/**
 * A picture with ready-made AVIF and WebP copies in public/ at several widths, for the home page pictures
 * that matter most for speed (next/image can't offer AVIF without Vercel's resizing: see lib/imageLoader.ts).
 * Fills its positioned parent, like next/image `fill`. The copies are cached for a year (next.config.ts):
 * for a new picture, use a new file or folder name.
 */
export function ReadyPicture({ dir, widths, webpWidths = widths, name, alt, sizes, priority, className = '' }: {
  /** public folder of the copies, e.g. /brand/hero */
  dir: string
  widths: number[]
  /** fallback for browsers without AVIF */
  webpWidths?: number[]
  /** file name of a given width, without the extension */
  name: (width: number) => string
  alt: string
  sizes: string
  priority: 'high' | 'low'
  className?: string
}) {
  const set = (list: number[], ext: string) => list.map((w) => `${dir}/${name(w)}.${ext} ${w}w`).join(', ')
  return (
    <picture>
      <source type="image/avif" srcSet={set(widths, 'avif')} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${dir}/${name(webpWidths[0])}.webp`} srcSet={set(webpWidths, 'webp')} sizes={sizes} alt={alt} fetchPriority={priority} decoding="async" className={`absolute inset-0 h-full w-full ${className}`} />
    </picture>
  )
}
