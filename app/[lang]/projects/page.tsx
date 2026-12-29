import type { Metadata } from 'next'
import Link from 'next/link'
import { ProjectGallery } from '@/components/ProjectGallery'
import { StaffOnly } from '@/components/StaffOnly'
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
  const galleryLabels = lang === 'en'
    ? { photos: 'photos', viewAll: 'View all photos', close: 'Close', prev: 'Previous photo', next: 'Next photo' }
    : { photos: 'รูป', viewAll: 'ดูรูปทั้งหมด', close: 'ปิด', prev: 'รูปก่อนหน้า', next: 'รูปถัดไป' }
  const groups = (['GOVERNMENT', 'PRIVATE', 'RESIDENTIAL'] as const).map((s) => ({ s, items: projects.filter((p) => p.sector === s) })).filter((g) => g.items.length)
  return (
    <>
      <PageHeader lang={lang} crumbs={[{ href: href(lang, '/projects'), label: d.nav.projects }]} eyebrow={d.nav.projects} title={t.title} intro={t.intro} />
      <div className="container-x py-12">
        <StaffOnly>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-brand/50 bg-brand-soft px-5 py-4">
            <p className="text-sm text-ink">{lang === 'en' ? 'You are signed in as staff — edit buttons are shown on each project.' : 'คุณเข้าสู่ระบบอยู่ — กด ✎ แก้ไข บนการ์ดผลงาน หรือเพิ่มผลงานใหม่ได้เลย'}</p>
            <Link href={`/admin/projects/new?return=${encodeURIComponent(href(lang, '/projects'))}`} className="btn btn-primary !py-2 text-sm">+ {lang === 'en' ? 'Add project' : 'เพิ่มผลงาน'}</Link>
          </div>
        </StaffOnly>
        {groups.map((g) => (
          <section key={g.s} className="mb-12">
            <h2 className="text-2xl font-bold text-heading">{t.sectors[g.s]}</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((p) => (
                <li key={p.id} id={p.slug} className="relative flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-rule bg-card transition hover:shadow-lg">
                  <StaffOnly>
                    <Link href={`/admin/projects/${p.id}?return=${encodeURIComponent(`${href(lang, '/projects')}#${p.slug}`)}`}
                      className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 slant bg-heading/85 px-3 py-1.5 text-xs font-semibold text-page shadow-lg backdrop-blur hover:bg-brand hover:text-white">
                      ✎ {lang === 'en' ? 'Edit' : 'แก้ไข'}
                    </Link>
                  </StaffOnly>
                  <ProjectGallery images={p.images} title={pick(lang, p.title, p.titleEn)} labels={galleryLabels} />
                  <div className="flex flex-1 flex-col p-5">
                  <p className="text-lg font-semibold text-heading">{pick(lang, p.title, p.titleEn)}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{pick(lang, p.summary, p.summaryEn)}</p>
                  <dl className="mt-auto flex flex-wrap gap-2 pt-4 text-xs text-ink">
                    {p.brandName && <div className="slant bg-surface px-2.5 py-1"><dt className="sr-only">{t.brand}</dt><dd>{p.brandName}</dd></div>}
                    {p.unitType && <div className="slant bg-surface px-2.5 py-1"><dt className="sr-only">{t.type}</dt><dd>{p.unitType}</dd></div>}
                    {p.units && <div className="slant bg-brand-soft px-2.5 py-1 font-semibold text-heading"><dt className="sr-only">{t.qty}</dt><dd>{d.units(p.units)}</dd></div>}
                    {p.yearBe && <div className="slant bg-surface px-2.5 py-1"><dt className="sr-only">{t.year}</dt><dd>{t.yearValue(p.yearBe)}</dd></div>}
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
