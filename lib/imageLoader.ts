// Every next/image on the site goes through here instead of Vercel's image resizing:
// its free monthly quota runs out, and pictures not yet cached then fail with HTTP 402.
// Portfolio photos have ready-made copies at these widths (public/projects/w384 and w828,
// made by scripts/project-thumbs.mjs); wider requests and all other pictures get the original.
const PROJECT_WIDTHS = [384, 828]

export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (!/^\/projects\/[^/]+\.webp$/.test(src)) return src
  const w = PROJECT_WIDTHS.find((x) => width <= x)
  return w ? src.replace('/projects/', `/projects/w${w}/`) : src
}
