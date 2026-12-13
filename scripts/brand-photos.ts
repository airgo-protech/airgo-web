// Puts the red AIRGO PRO-TECH corner band (photo-band.svg, a vector redraw of
// the artwork on the older photos in public/projects) on every photo in a folder, subfolders included.
//   npx tsx scripts/brand-photos.ts "D:\airgo-photos"
// Originals are never changed: results go to "<folder>-branded" as .webp.
import { mkdir, readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const MAX_SIDE = 1920 // same limit as lib/upload.ts
const BAND = path.join(import.meta.dirname, 'photo-band.svg')
const BAND_WIDTH = 0.535 // of a square photo's side

async function main() {
  if (!process.argv[2]) throw new Error('Usage: npx tsx scripts/brand-photos.ts "<photo folder>"')
  const src = path.resolve(process.argv[2])
  const out = `${src}-branded`
  const entries = await readdir(src, { recursive: true, withFileTypes: true })
  const photos = entries.filter((e) => e.isFile() && /\.(jpe?g|png|webp|heic|heif|avif)$/i.test(e.name))
  const svg = await readFile(BAND, 'utf8')
  let done = 0
  const failed: string[] = []
  for (const e of photos) {
    const file = path.join(e.parentPath, e.name)
    const rel = path.relative(src, file)
    try {
      // rotate() applies the phone's orientation flag before measuring
      const { data, info } = await sharp(file).rotate().flatten({ background: '#fff' })
        .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
        .png({ compressionLevel: 1 }).toBuffer({ resolveWithObject: true })
      const width = Math.min(info.width, Math.round(Math.sqrt(info.width * info.height) * BAND_WIDTH))
      // drawn from the vector at its final size, so nothing is enlarged or blurred
      const band = await sharp(Buffer.from(svg.replace(/width="\d+" height="\d+"/, `width="${width}" height="${Math.round((width * 236) / 700)}"`))).png().toBuffer()
      // keep the old extension in the name so IMG_1.jpg and IMG_1.png don't overwrite each other
      const { dir, name, ext } = path.parse(rel)
      const target = path.join(out, dir, `${name}-${ext.slice(1).toLowerCase()}.webp`)
      await mkdir(path.dirname(target), { recursive: true })
      await sharp(data).composite([{ input: band, gravity: 'northeast' }]).webp({ quality: 90, smartSubsample: true }).toFile(target)
      done++
    } catch (err) {
      failed.push(`${rel}: ${(err as Error).message.split('\n')[0]}`)
    }
  }
  console.log(`${done}/${photos.length} photos → ${out}`)
  if (failed.length) {
    console.log(`Failed (${failed.length}):\n  ${failed.join('\n  ')}`)
    process.exitCode = 1
  }
}

main().catch((err) => { console.error((err as Error).message); process.exit(1) })
