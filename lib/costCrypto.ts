import 'server-only'
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

// Our cost is stored encrypted (AES-256-GCM), so a leaked database or backup does not
// reveal it. The key is COST_ENCRYPTION_KEY: 32 random bytes in base64, kept only in the
// environment (.env, Vercel). Losing the key means entering the costs again.
// Format: v1.<iv>.<tag>.<ciphertext>, base64url. The size's id is authenticated with
// it, so a value copied onto another row does not decrypt.
function key() {
  const k = Buffer.from(process.env.COST_ENCRYPTION_KEY ?? '', 'base64')
  return k.length === 32 ? k : null
}
export const hasCostKey = () => key() !== null

export function encryptCost(cost: number, specId: string) {
  const k = key()
  if (!k) throw new Error('COST_ENCRYPTION_KEY is missing or is not 32 bytes of base64')
  const iv = randomBytes(12)
  const c = createCipheriv('aes-256-gcm', k, iv).setAAD(Buffer.from(specId))
  // padded, so the length does not hint at the size of the number
  const data = Buffer.concat([c.update(String(cost).padStart(10, '0'), 'utf8'), c.final()])
  return ['v1', ...[iv, c.getAuthTag(), data].map((b) => b.toString('base64url'))].join('.')
}

/** The cost, or null when it cannot be read (no key, wrong key, altered value). */
export function decryptCost(stored: string, specId: string) {
  const k = key()
  const [v, iv, tag, data] = stored.split('.')
  if (!k || v !== 'v1' || !iv || !tag || !data) return null
  try {
    const d = createDecipheriv('aes-256-gcm', k, Buffer.from(iv, 'base64url'), { authTagLength: 16 }).setAAD(Buffer.from(specId)).setAuthTag(Buffer.from(tag, 'base64url'))
    const n = parseInt(Buffer.concat([d.update(Buffer.from(data, 'base64url')), d.final()]).toString('utf8'), 10)
    return Number.isFinite(n) ? n : null
  } catch {
    return null
  }
}
