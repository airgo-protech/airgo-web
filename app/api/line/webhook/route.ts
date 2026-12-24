import { sendLine, validLineSignature } from '@/lib/line'

// LINE webhook. Its only job is to tell staff the ID of a LINE group, the value
// for LINE_NOTIFY_GROUP (lib/notify.ts); LINE shows group IDs nowhere else.
// The bot answers when it joins a group, or when someone there types "รหัสกลุ่ม".
// Every other event, including customers' chats, is ignored and not stored.
// Closed until LINE_CHANNEL_SECRET is set.
const ASK = 'รหัสกลุ่ม'

type LineEvent = { type: string; replyToken?: string; source?: { type: string; groupId?: string }; message?: { type: string; text?: string } }

export async function POST(req: Request) {
  const secret = process.env.LINE_CHANNEL_SECRET
  const body = await req.text()
  if (!secret || !validLineSignature(body, req.headers.get('x-line-signature'), secret)) return new Response('Unauthorized', { status: 401 })

  let events: LineEvent[]
  try { events = JSON.parse(body).events ?? [] } catch { return new Response(null, { status: 400 }) }

  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN
  if (!token) return new Response(null, { status: 200 })
  await Promise.all(events.map(async (e) => {
    const groupId = e.source?.type === 'group' && e.source.groupId
    const asked = e.type === 'join' || (e.type === 'message' && e.message?.type === 'text' && e.message.text?.trim() === ASK)
    if (groupId && e.replyToken && asked) await sendLine('reply', { replyToken: e.replyToken }, groupId, token)
  }))
  return new Response(null, { status: 200 })
}
