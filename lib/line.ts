import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'

// LINE Messaging API basics, shared by the lead alerts (lib/notify.ts) and the
// webhook (app/api/line/webhook).

/** True when `signature` (the x-line-signature header) is LINE's signature of the raw body. */
export function validLineSignature(body: string, signature: string | null, secret: string) {
  if (!signature) return false
  const expected = createHmac('sha256', secret).update(body).digest()
  const actual = Buffer.from(signature, 'base64')
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

/** POST a text message to LINE. Logs a failure and returns false; never throws. */
export async function sendLine(kind: 'push' | 'reply', target: { to: string } | { replyToken: string }, text: string, token: string) {
  try {
    const res = await fetch(`https://api.line.me/v2/bot/message/${kind}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ ...target, messages: [{ type: 'text', text: text.slice(0, 4900) }] }),
    })
    if (res.ok) return true
    console.error(`LINE ${kind} failed`, res.status, await res.text().catch(() => ''))
  } catch (e) {
    console.error(`LINE ${kind} failed`, e)
  }
  return false
}
