import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getProjects } from '@/lib/catalog'
import { PageHeader } from '@/components/PageHeader'
import { alternates, getDict, hasLocale, href, pick } from '@/lib/i18n'

export const revalidate = 3600

export async function generateMetadata({ params }: PageProps<'/[lang]/projects'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang).projects
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(lang, '/projects') }
}

export default async function ProjectsPage({ params }: PageProps<'/[lang]/projects'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const d = getDict(lang)
  const t = d.projects
  const projects = await getProjects()
  const groups = (['GOVERNMENT', 'PRIVATE', 'RESIDENTIAL'] as const).map((s) => ({ s, items: projects.filter((p) => p.sector === s) })).filter((g) => g.items.length)
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/projects'), label: d.nav.projects }]} eyebrow={d.nav.projects} title={t.title} intro={t.intro} />
      <div className="container-x py-12">
        {groups.map((g) => (
          <section key={g.s} className="mb-12">
            <h2 className="text-2xl font-bold text-heading">{t.sectors[g.s]}</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((p) => (
                <li key={p.id} id={p.slug} className="scroll-mt-24 overflow-hidden rounded-2xl border border-rule bg-card">
                  {p.images[0] && (
                    <div className="relative aspect-[4/3] bg-surface">
                      <Image src={p.images[0]} alt={pick(lang, p.title, p.titleEn)} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
                      {p.images.length > 1 && <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">{p.images.length} {lang === 'en' ? 'photos' : 'รูป'}</span>}
                    </div>
                  )}
                  {p.images.length > 1 && (
                    <div className="grid grid-cols-4 gap-1 p-1">
                      {p.images.slice(1, 5).map((src) => (
                        <div key={src} className="relative aspect-square overflow-hidden rounded bg-surface"><Image src={src} alt="" fill sizes="100px" className="object-cover" /></div>
                      ))}
                    </div>
                  )}
                  <div className="p-5">
                  <p className="text-lg font-semibold text-heading">{pick(lang, p.title, p.titleEn)}</p>
                  <p className="mt-1 text-sm text-muted">{pick(lang, p.summary, p.summaryEn)}</p>
                  <dl className="mt-4 flex flex-wrap gap-2 text-xs text-ink">
                    {p.brandName && <div className="rounded-full bg-surface px-2.5 py-1"><dt className="sr-only">{t.brand}</dt><dd>{p.brandName}</dd></div>}
                    {p.unitType && <div className="rounded-full bg-surface px-2.5 py-1"><dt className="sr-only">{t.type}</dt><dd>{p.unitType}</dd></div>}
                    {p.units && <div className="rounded-full bg-brand-soft px-2.5 py-1 font-semibold text-heading"><dt className="sr-only">{t.qty}</dt><dd>{d.units(p.units)}</dd></div>}
                  </dl>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
