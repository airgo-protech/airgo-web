'use server'
import { requireAdmin } from '@/lib/auth'
import { saveImage } from '@/lib/upload'

export async function uploadImage(form: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin(['ADMIN', 'ASSISTANT'])
  const file = form.get('file')
  const folder = String(form.get('folder') ?? 'misc')
  if (!(file instanceof File) || !file.size) return { error: 'ไม่พบไฟล์' }
  try {
    return { url: await saveImage(file, folder) }
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'อัปโหลดไม่สำเร็จ' }
  }
}
