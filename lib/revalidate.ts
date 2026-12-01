import 'server-only'
import { revalidatePath, revalidateTag } from 'next/cache'

/** After an admin edit: refresh every public page (both languages), sitemap and llms.txt. */
export function revalidatePublic() {
  revalidatePath('/[lang]', 'layout')
  revalidatePath('/sitemap.xml')
  revalidatePath('/llms.txt')
  revalidateTag('catalog', { expire: 0 })
}
