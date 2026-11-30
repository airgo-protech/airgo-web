import { QuoteForm } from './QuoteForm'
import { getDict, type Locale } from '@/lib/i18n'

export function CtaQuote({ lang, title, body, kind }: { lang: Locale; title: string; body: string; kind: string }) {
  return (
    <section id="quote" className="container-x scroll-mt-24 py-12">
      <div className="grid gap-8 rounded-3xl border border-rule bg-card p-6 md:grid-cols-[1fr_1.4fr] md:p-10">
        <div><h2 className="text-2xl font-bold text-heading">{title}</h2><p className="mt-2 text-muted">{body}</p></div>
        <QuoteForm lang={lang} t={getDict(lang).form} defaultKind={kind} />
      </div>
    </section>
  )
}
