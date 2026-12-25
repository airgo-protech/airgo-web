// Pixel size of the built-in article covers (public/articles), so the article page can
// reserve the picture's space before it loads and the text below doesn't jump.
const SIZES: Record<string, [number, number]> = {
  '/articles/048b81131008.webp': [747, 421],
  '/articles/0b245830b0cf.webp': [1000, 1000],
  '/articles/1e8d690e55a0.webp': [600, 400],
  '/articles/1ffa424e14ad.webp': [1000, 1000],
  '/articles/271a8252c5a2.webp': [600, 400],
  '/articles/27b9b1e233ae.webp': [1000, 1000],
  '/articles/4a2933036ed2.webp': [754, 470],
  '/articles/5064cb515000.webp': [1000, 1000],
  '/articles/65e25ecd4b68.webp': [500, 285],
  '/articles/716402a30163.webp': [840, 560],
  '/articles/7582d21183ae.webp': [724, 482],
  '/articles/8cbaea520a36.webp': [1000, 1000],
  '/articles/90c1a5b56bbc.webp': [1000, 1000],
  '/articles/9319f8cf7fb2.webp': [1050, 700],
  '/articles/94dbf040f9ec.webp': [1000, 1000],
  '/articles/9a9d7bf06ea6.webp': [1200, 500],
  '/articles/9d9c2f3ae87f.webp': [846, 480],
  '/articles/bb9eeefc7e7f.webp': [950, 418],
  '/articles/c16016524b21.webp': [1000, 1000],
  '/articles/d1f8e451f4da.webp': [900, 506],
  '/articles/df1dcbbe356d.webp': [1000, 1000],
  '/articles/e06b5787de13.webp': [1024, 768],
  '/articles/home-ac-voltage.webp': [1000, 1000],
  '/articles/home-garden-cooling.webp': [1344, 896],
}

/** Covers uploaded in the back office aren't listed: they get a square box, shown whole inside it. */
export const coverSize = (src: string): [number, number] => SIZES[src] ?? [1200, 1200]
