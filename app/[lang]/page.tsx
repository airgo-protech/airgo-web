import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBrands, getProjects } from '@/lib/catalog'
import { CtaQuote } from '@/components/CtaQuote'
import { BrandLogo } from '@/components/BrandLogo'
import { company } from '@/lib/site'
import { governmentClients } from '@/data/clients'
import { getDict, hasLocale, href, pick } from '@/lib/i18n'

export const revalidate = 3600

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDict(lang)
  const h = t.home
  const p = t.projectWork
  const [brands, projects] = await Promise.all([getBrands(), getProjects()])
  const featured = projects.filter((x) => x.images.length).slice(0, 6)
  return (
    <>
      {/* Light hero: the office illustration sits behind a slanted edge (the logo's angle), red marks the headline and main action */}
      <section className="band pb-12 md:pb-14">
        <div className="relative lg:flex lg:min-h-[600px] lg:items-center 2xl:min-h-[680px]">
        <div className="container-x relative z-[1] pt-14 lg:py-16">
          <div className="lg:max-w-[46%]">
            <p className="eyebrow">{h.eyebrow(company.founded)}</p>
            <h1 className="mt-6 text-[2.5rem] leading-[1.2] md:text-5xl xl:text-6xl xl:leading-[1.15] text-heading"><span className="text-brand">{h.h1a}</span><br />{h.h1b}</h1>
            <p className="mt-5 max-w-xl text-lg lg:max-w-[25rem] xl:max-w-[28rem] leading-relaxed text-muted">{h.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#quote" className="btn btn-primary">{h.ctaProject}</Link>
              <Link href={href(lang, '/projects')} className="btn btn-ghost">{h.ctaPortfolio}</Link>
            </div>
          </div>
        </div>
        <div className="hero-photo relative mt-10 aspect-[3/2] lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:aspect-auto lg:w-[56%]">
          {/* object-cover scales this 3:2 picture to the hero's height (600/680px), so it is drawn at least 900/1020px wide */}
          <Image src="/brand/office-illustration-hd.webp" alt={h.heroAlt} fill preload quality={90} sizes="(min-width:1536px) max(56vw, 1020px), (min-width:1024px) max(56vw, 900px), 100vw" className="object-cover object-[84%_80%]" />
        </div>
        </div>
        <div className="container-x relative z-[1] mt-8 md:mt-10">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
            {h.stats.map(([n, label]) => (
              <div key={n}><dt className="text-brand text-2xl font-semibold md:text-3xl">{n}</dt><dd className="text-sm text-muted">{label}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      {/* Agency emblems glide past in one line and grow at the centre (.logo-flow in globals.css).
          They keep their official colours, so this strip stays light in dark theme too. */}
      <section className="logo-flow py-12 md:py-16" style={{ '--n': governmentClients.length } as React.CSSProperties}>
        <h2 className="container-x text-center text-lg font-semibold text-[#15171c] md:text-2xl">{h.clientsTitle}</h2>
        <ul className="mt-6 md:mt-8">
          {governmentClients.map((c, i) => (
            <li key={c.slug} style={{ '--i': i } as React.CSSProperties}>
              <Link href={`${href(lang, '/projects')}#${c.project}`} title={pick(lang, c.name, c.nameEn)}>
                <Image src={`/clients/${c.slug}.webp`} alt={pick(lang, c.name, c.nameEn)} fill sizes="200px" loading="eager" className="object-contain" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{h.projectsEyebrow}</p>
            <h2 className="mt-3 text-3xl font-bold text-heading md:text-4xl">{h.projectsTitle}</h2>
          </div>
          <Link href={href(lang, '/projects')} className="btn btn-ghost">{h.allProjects}</Link>
        </div>
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((x) => (
            <li key={x.id}>
              <Link href={`${href(lang, '/projects')}#${x.slug}`} className="group block">
                {/* cropped from the top-right, so the AIRGO band on the photo always stays */}
                <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                  <Image src={x.images[0]} alt="" fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover object-right-top transition duration-500 group-hover:scale-[1.03]" />
                </div>
                <h3 className="mt-4 text-lg font-semibold leading-snug text-heading group-hover:text-brand">{pick(lang, x.title, x.titleEn)}</h3>
                <p className="mt-1 text-sm text-muted">{[x.brandName, x.unitType, x.units && t.units(x.units)].filter(Boolean).join(' · ')}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-dark py-20 text-white md:py-28">
        <div className="container-x">
          <p className="eyebrow eyebrow-gold">{h.processEyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold md:text-4xl">{h.processTitle}</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {p.steps.map(([title, body], i) => (
              <li key={title} className="border-t border-white/20 pt-5">
                <p className="gold-text inline-block text-2xl font-semibold">{i + 1}</p>
                <h3 className="mt-2 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{body}</p>
              </li>
            ))}
          </ol>
          <h3 className="mt-14 text-lg font-semibold">{p.systemsTitle}</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.systems.map((x) => <li key={x} className="border border-white/20 px-3.5 py-1.5 text-sm text-white/85">{x}</li>)}
          </ul>
        </div>
      </section>

      <section className="container-x py-20 md:py-28">
        <p className="eyebrow">{h.servicesEyebrow}</p>
        <h2 className="mt-3 text-3xl font-bold text-heading md:text-4xl">{h.servicesTitle}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {h.paths.map((x) => (
            <Link key={x.path} href={href(lang, x.path)} className="cut group relative flex flex-col border border-rule bg-card p-6 transition hover:border-brand">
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
            {brands.map((b) => (
              <Link key={b.slug} href={href(lang, `/brands/${b.slug}`)} aria-label={b.name} title={b.name}
                className="cut logo-tile group grid h-24 place-items-center border border-rule px-5 transition hover:border-brand">
                <BrandLogo name={b.name} logo={b.logo} slug={b.slug} className="h-10 w-full max-w-[140px]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-10 md:pt-16"><CtaQuote lang={lang} kind="PROJECT" title={p.quoteTitle} body={p.quoteBody} /></div>
    </>
  )
}
