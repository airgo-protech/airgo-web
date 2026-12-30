// Makes the small copies of portfolio photos that lib/imageLoader.ts uses.
// Run after adding photos to public/projects: node scripts/project-thumbs.mjs
import { mkdir, readdir, stat } from 'node:fs/promises'
import sharp from 'sharp'

const dir = 'public/projects'
const files = (await readdir(dir)).filter((f) => f.endsWith('.webp'))
for (const w of [384, 828]) {
  await mkdir(`${dir}/w${w}`, { recursive: true })
  for (const f of files) {
    const out = `${dir}/w${w}/${f}`
    const [src, old] = await Promise.all([stat(`${dir}/${f}`), stat(out).catch(() => null)])
    if (old && old.mtimeMs >= src.mtimeMs) continue
    await sharp(`${dir}/${f}`).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82, effort: 5 }).toFile(out)
  }
}
console.log(`${files.length} photos done`)
