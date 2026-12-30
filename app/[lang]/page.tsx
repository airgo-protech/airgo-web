import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBrands, getProjects } from '@/lib/catalog'
import { CtaQuote } from '@/components/CtaQuote'
import { StepTabs } from '@/components/StepTabs'
import { BrandLogo } from '@/components/BrandLogo'
import { company } from '@/lib/site'
import { governmentClients } from '@/data/clients'
import { CATALOG_OPEN } from '@/lib/catalogOpen'
import { getDict, hasLocale, href, pick } from '@/lib/i18n'
import { ReadyPicture } from '@/components/ReadyPicture'

// Projects on the home page, in this order (chosen by the owner)
const HOME_PROJECTS = ['thammasat-rangsit', 'mwa-203-units', 'state-railway-246-units', 'pea-head-office']

export const revalidate = 3600

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDict(lang)
  const h = t.home
  const p = t.projectWork
  const [brands, projects] = await Promise.all([getBrands(), getProjects()])
  const featured = HOME_PROJECTS.flatMap((slug) => projects.filter((x) => x.slug === slug && x.images.length))
  return (
    <>
      {/* Light hero: the office illustration sits behind a slanted edge (the logo's angle), red marks the headline and main action */}
      <section className="band">
        <div className="relative lg:flex lg:min-h-[600px] lg:items-center 2xl:min-h-[680px]">
        <div className="container-x relative z-[1] pt-14 lg:py-16">
          <div className="lg:max-w-[46%]">
            <p className="eyebrow">{h.eyebrow(company.founded)}</p>
            <h1 className="mt-6 text-[2.5rem] leading-[1.2] md:text-5xl xl:text-6xl xl:leading-[1.15] text-heading"><span className="text-brand">{h.h1a}</span><br />{h.h1b}</h1>
            <p className="mt-5 max-w-xl text-lg lg:max-w-[25rem] xl:max-w-[28rem] leading-relaxed text-muted">{h.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#quote" className="btn btn-primary">{h.ctaProject}</Link>
              {CATALOG_OPEN && <Link href={href(lang, '/products')} className="btn btn-ghost">{h.ctaPrices}</Link>}
            </div>
          </div>
        </div>
        <div className="hero-edge" aria-hidden />
        <div className="hero-photo relative mt-10 aspect-[3/2] lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:aspect-auto lg:w-[56%]">
          {/* object-cover scales this 3:2 picture to the hero's height (600/680px), so it is drawn at least 900/1020px wide */}
          <ReadyPicture dir="/brand/hero" widths={[640, 750, 828, 1080, 1200, 1920]} webpWidths={[828, 1920]} name={String} alt={h.heroAlt} priority="high" sizes="(min-width:1536px) max(56vw, 1020px), (min-width:1024px) max(56vw, 900px), 100vw" className="object-cover object-[84%_80%]" />
        </div>
        </div>
        <div className="red-band relative z-[1] py-8 md:py-9"><div className="container-x">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
            {h.stats.map(([n, label]) => (
              <div key={n}><dt className="text-2xl font-semibold md:text-3xl">{n}</dt><dd className="text-sm text-white/90">{label}</dd></div>
            ))}
          </dl>
        </div></div>
      </section>

      {/* Agency emblems glide past in one line and grow at the centre (.logo-flow in globals.css).
          They keep their official colours; in dark theme each sits on a white coin. */}
      <section className="logo-flow py-12 md:py-16" style={{ '--n': governmentClients.length } as React.CSSProperties}>
        <h2 className="container-x text-center text-lg font-semibold text-heading md:text-2xl">{h.clientsTitle}</h2>
        <ul className="mt-6 md:mt-8">
          {governmentClients.map((c, i) => (
            // 256px files on every screen; low priority, so twelve emblems don't compete with the hero picture
            <li key={c.slug} style={{ '--i': i } as React.CSSProperties}>
              <Link href={`${href(lang, '/projects')}#${c.project}`} title={pick(lang, c.name, c.nameEn)}>
                <ReadyPicture dir="/clients/w256" widths={[256]} name={() => c.slug} alt={pick(lang, c.name, c.nameEn)} priority="low" sizes="(max-width:767px) 85px, (min-resolution:1.5dppx) 128px, 200px" className="object-contain" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* One-screen mosaic of the four HOME_PROJECTS: 2×2 on phones; one large, one wide and two small from md up */}
      <section className="container-x py-12 md:py-20">
        <p className="eyebrow">{h.projectsEyebrow}</p>
        <h2 className="mt-3 text-2xl font-bold text-heading md:text-4xl">{h.projectsTitle}</h2>
        <ul className="mt-6 grid grid-cols-2 gap-2 md:mt-8 md:h-[30rem] md:grid-cols-4 md:grid-rows-2 md:gap-3">
          {featured.map((x, i) => (
            <li key={x.id} className={`aspect-square md:aspect-auto ${['md:col-span-2 md:row-span-2', 'md:col-span-2'][i] ?? ''}`}>
              <Link href={`${href(lang, '/projects')}#${x.slug}`} className="group relative block h-full overflow-hidden bg-dark text-white">
                {/* cropped from the top-right, so the AIRGO band on the photo always stays */}
                <Image src={x.images[0]} alt="" fill sizes={i < 2 ? '(min-width:1216px) 600px, 50vw' : '(min-width:1216px) 300px, (min-width:768px) 25vw, 50vw'} className="object-cover object-right-top transition duration-700 group-hover:scale-105" />
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                <span className={`absolute inset-x-0 bottom-0 p-3 ${i === 0 ? 'md:p-6' : 'md:p-4'}`}>
                  {x.units ? <span className={`block font-semibold leading-none text-xl ${i === 0 ? 'md:text-5xl' : 'md:text-2xl'}`}>{t.units(x.units)}</span> : null}
                  <span className={`mt-1.5 line-clamp-2 font-semibold leading-snug text-[13px] ${i === 0 ? 'md:text-xl' : 'md:text-sm'}`}>{pick(lang, x.title, x.titleEn).replace(/\s*\(\d+ (ชุด|เครื่อง|units)\)$/, '')}</span>
                  <span className={`mt-0.5 hidden truncate text-xs text-white/75 md:block ${i === 0 ? 'md:text-sm' : ''}`}>{[x.brandName, x.unitType].filter(Boolean).join(' · ')}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 text-center">
          <Link href={href(lang, '/projects')} className="btn btn-primary w-full sm:w-auto">{h.allProjects(projects.length)} →</Link>
        </div>
      </section>

      <section className="red-band py-12 md:py-28">
        <div className="container-x">
          <p className="eyebrow eyebrow-gold">{h.processEyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">{h.processTitle}</h2>
          <StepTabs steps={p.steps} short={p.stepsShort} label={h.processTitle} onRed className="mt-7 lg:hidden" />
          <ol className="mt-10 hidden gap-6 lg:grid lg:grid-cols-5">
            {p.steps.map(([title, body], i) => (
              <li key={title} className="border-t border-white/40 pt-5">
                <p className="text-3xl font-semibold">{i + 1}</p>
                <h3 className="mt-2 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/90">{body}</p>
              </li>
            ))}
          </ol>
          <h3 className="mt-8 text-lg font-semibold md:mt-14">{p.systemsTitle}</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.systems.map((x) => <li key={x} className="border border-white/45 px-2.5 py-1 text-[13px] lg:px-3.5 lg:py-1.5 lg:text-sm text-white">{x}</li>)}
          </ul>
        </div>
      </section>

      <section className="container-x py-20 md:py-28">
        <p className="eyebrow">{h.servicesEyebrow}</p>
        <h2 className="mt-3 text-3xl font-bold text-heading md:text-4xl">{h.servicesTitle}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {/* while the catalogue is off, the supply card asks for a quote instead */}
          {h.paths.map((x) => (CATALOG_OPEN || x.path !== '/products' ? x : { ...x, path: '/contact', cta: t.quoteCta })).map((x) => (
            <Link key={x.title} href={href(lang, x.path)} className="cut group relative flex flex-col border border-rule bg-card p-6 transition hover:border-brand">
              <h3 className="text-xl font-bold text-heading">{x.title}</h3>
              <p className="mt-2 text-muted">{x.body}</p>
              <p className="mt-auto pt-5 font-semibold text-brand">{x.cta} →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-surface py-20">
        <div className="container-x">
          <p className="eyebrow">{h.brandsEyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold text-heading">{h.brandsTitle}</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {brands.map((b) => CATALOG_OPEN ? (
              <Link key={b.slug} href={href(lang, `/brands/${b.slug}`)} aria-label={b.name} title={b.name}
                className="cut logo-tile group grid h-24 place-items-center border border-rule px-5 transition hover:border-brand">
                <BrandLogo name={b.name} logo={b.logo} slug={b.slug} className="h-10 w-full max-w-[140px]" />
              </Link>
            ) : (
              <div key={b.slug} className="cut logo-tile grid h-24 place-items-center border border-rule px-5">
                <BrandLogo name={b.name} logo={b.logo} slug={b.slug} className="h-10 w-full max-w-[140px]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-10 md:pt-16"><CtaQuote lang={lang} kind="PROJECT" title={p.quoteTitle} body={p.quoteBody} /></div>
    </>
  )
}
