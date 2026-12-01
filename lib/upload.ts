import 'server-only'
import { randomBytes } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'

const MAX_BYTES = 15 * 1024 * 1024
const MAX_SIDE = 1920
const UPLOADS_BUCKET = 'uploads' // declared in neon.ts

// Credentials, endpoint and region come from the standard AWS_* env vars.
// Neon requires path-style addressing.
let s3: S3Client | undefined
const neonStorage = () => (s3 ??= new S3Client({ forcePathStyle: true }))
/** public_read objects are served at <endpoint>/<bucket>/<key> */
const publicUrl = (key: string) => `${process.env.AWS_ENDPOINT_URL_S3!.replace(/\/$/, '')}/${UPLOADS_BUCKET}/${key}`

const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif']

/**
 * Store an uploaded photo and return its public URL.
 * Every image is re-encoded (auto-rotated, max 1920 px, WebP) — this also strips
 * EXIF/GPS from phone photos and rejects anything that isn't really an image.
 * Storage, first one configured wins:
 *  1. Neon Object Storage — the public_read `uploads` bucket from neon.ts
 *     (AWS_* vars from `neon deploy` / `neon env pull`). Keys are unique, so
 *     objects are cached as immutable.
 *  2. Vercel Blob (BLOB_READ_WRITE_TOKEN) — earlier uploads still point here.
 *  3. Local dev with neither: public/uploads/.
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

  if (process.env.AWS_ENDPOINT_URL_S3) {
    await neonStorage().send(new PutObjectCommand({
      Bucket: UPLOADS_BUCKET, Key: name, Body: webp,
      ContentType: 'image/webp', CacheControl: 'public, max-age=31536000, immutable',
    }))
    return publicUrl(name)
  }
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import('@vercel/blob')
    const blob = await put(name, webp, { access: 'public', contentType: 'image/webp' })
    return blob.url
  }
  if (process.env.VERCEL) throw new Error('ยังไม่ได้ตั้งค่าที่เก็บรูป (Neon Object Storage)')
  const out = path.join(process.cwd(), 'public', 'uploads', name)
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, webp)
  return `/uploads/${name}`
}
