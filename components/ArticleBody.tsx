import Image from 'next/image'
import { Fragment } from 'react'

// Renders the simple Markdown used for articles: blank-line separated blocks of
// "## " / "### " headings, "- " list items, "> " quotes, ![](src) images and
// paragraphs, with **bold** inline. Text is rendered as React text (never HTML).
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i} className="font-semibold text-heading">{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>)
}

export function ArticleBody({ body, title }: { body: string; title: string }) {
  const blocks = body.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
  const out: React.ReactNode[] = []
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    const img = b.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)
    if (img) {
      out.push(
        <figure key={i} className="my-8 overflow-hidden rounded-2xl bg-surface">
          <Image src={img[2]} alt={img[1] || title} width={1200} height={800} sizes="(min-width:768px) 720px, 100vw" className="h-auto w-full" />
        </figure>,
      )
    } else if (b.startsWith('### ')) out.push(<h3 key={i} className="mt-8 text-xl font-bold text-heading">{inline(b.slice(4))}</h3>)
    else if (b.startsWith('## ')) out.push(<h2 key={i} className="mt-10 text-2xl font-bold text-heading">{inline(b.slice(3))}</h2>)
    else if (b.startsWith('> ')) out.push(<blockquote key={i} className="my-6 border-l-4 border-brand pl-4 text-ink/80">{inline(b.slice(2))}</blockquote>)
    else if (b.startsWith('- ')) {
      const items = [b]
      while (blocks[i + 1]?.startsWith('- ')) items.push(blocks[++i])
      out.push(<ul key={i} className="my-4 list-disc space-y-2 pl-6 marker:text-brand">{items.map((t, k) => <li key={k}>{inline(t.slice(2))}</li>)}</ul>)
    } else out.push(<p key={i} className="my-4">{inline(b)}</p>)
  }
  return <div className="text-[17px] leading-[1.9] text-ink/90">{out}</div>
}
