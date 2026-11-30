import 'server-only'
import { randomBytes } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const MAX_BYTES = 15 * 1024 * 1024
const MAX_SIDE = 1920
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif']

/**
 * Store an uploaded photo and return its public URL.
 * Every image is re-encoded (auto-rotated, max 1920 px, WebP) — this also strips
 * EXIF/GPS from phone photos and rejects anything that isn't really an image.
 * Production: Vercel Blob (BLOB_READ_WRITE_TOKEN, added from Vercel → Storage → Blob).
 * Local dev without a token: public/uploads/.
 */
export async function saveImage(file: File, folder: string): Promise<string> {
  if (!OK_TYPES.includes(file.type)) throw new Error('รองรับเฉพาะไฟล์รูป JPG, PNG, WebP, HEIC')
  if (file.size > MAX_BYTES) throw new Error('ไฟล์ใหญ่เกิน 15 MB')
  const webp = await sharp(Buffer.from(await file.arrayBuffer()))
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer()
  const name = `${folder.replace(/[^a-z0-9-]/gi, '')}/${Date.now()}-${randomBytes(4).toString('hex')}.webp`

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob')
    const blob = await put(name, webp, { access: 'public', contentType: 'image/webp' })
    return blob.url
  }
  if (process.env.VERCEL) throw new Error('ยังไม่ได้ตั้งค่าที่เก็บรูป (Vercel Blob)')
  const out = path.join(process.cwd(), 'public', 'uploads', name)
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, webp)
  return `/uploads/${name}`
}
