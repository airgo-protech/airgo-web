import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBrands, getFeaturedProducts, getProjects } from '@/lib/catalog'
import { ProductCard } from '@/components/ProductCard'
import { BrandLogo } from '@/components/BrandLogo'
import { company } from '@/lib/site'
import { getDict, hasLocale, href, pick } from '@/lib/i18n'

export const revalidate = 3600

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDict(lang)
  const h = t.home
  const [products, brands, projects] = await Promise.all([getFeaturedProducts(8), getBrands(), getProjects()])
  return (
    <>
      <section className="relative overflow-hidden bg-dark text-white">
        <div className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_85%_-10%,#c0262c55,transparent),radial-gradient(40rem_20rem_at_0%_110%,#c0262c30,transparent)]" />
        <div className="container-x relative grid items-center gap-10 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
          <div>
            <p className="eyebrow !text-gold">{h.eyebrow(company.founded)}</p>
            <h1 className="mt-3 text-4xl font-bold leading-tight md:text-5xl">{h.h1a}<br />{h.h1b}</h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">{h.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={href(lang, '/contact')} className="btn btn-primary">{h.ctaQuote}</Link>
              <Link href={href(lang, '/brands/tasaki')} className="btn btn-on-dark">{h.ctaTasaki}</Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-md">
            <div className="absolute inset-6 rounded-full bg-white/5" />
            {products[0]?.images[0] && <Image src={products[0].images[0]} alt={`Tasaki ${products[0].model}`} fill priority sizes="(min-width:768px) 40vw, 90vw" className="object-contain drop-shadow-2xl" />}
          </div>
        </div>
        <div className="container-x relative grid grid-cols-2 gap-px overflow-hidden rounded-t-2xl bg-white/10 md:grid-cols-4">
          {h.stats.map(([n, label]) => (
            <div key={n} className="bg-dark-2/90 px-5 py-5"><p className="text-2xl font-bold">{n}</p><p className="text-sm text-white/70">{label}</p></div>
          ))}
        </div>
      </section>

      <section className="container-x py-16">
        <p className="eyebrow">{h.servicesEyebrow}</p>
        <h2 className="mt-2 text-3xl font-bold text-heading">{h.servicesTitle}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {h.paths.map((p) => (
            <Link key={p.path} href={href(lang, p.path)} className="group rounded-2xl border border-rule bg-card p-6 transition hover:border-brand hover:shadow-lg">
              <h3 className="text-xl font-bold text-heading">{p.title}</h3>
              <p className="mt-2 text-muted">{p.body}</p>
              <p className="mt-5 font-semibold text-brand">{p.cta} →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-surface py-16">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Image src="/brands/logos/tasaki.png" alt="Tasaki" width={152} height={40} className="theme-light-only h-9 w-auto" />
              <Image src="/brands/logos/tasaki-white.png" alt="Tasaki" width={152} height={40} className="theme-dark-only h-9 w-auto" />
              <h2 className="mt-3 text-3xl font-bold text-heading">{h.tasakiTitle}</h2>
              <p className="mt-1 text-muted">{h.tasakiBody}</p>
            </div>
            <Link href={href(lang, '/brands/tasaki')} className="btn btn-ghost">{h.allModels}</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {products.map((p) => <ProductCard key={p.id} lang={lang} {...p} brandName="Tasaki" />)}
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <p className="eyebrow">{h.brandsEyebrow}</p>
        <h2 className="mt-2 text-3xl font-bold text-heading">{h.brandsTitle}</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((b) => (
            <Link key={b.slug} href={href(lang, `/brands/${b.slug}`)} aria-label={b.name} title={b.name}
              className={`logo-tile group grid h-24 place-items-center rounded-2xl border px-5 transition hover:-translate-y-0.5 hover:shadow-lg ${b.featured ? 'border-tasaki ring-2 ring-tasaki/30' : 'border-rule hover:border-brand'}`}>
              <BrandLogo name={b.name} logo={b.logo} slug={b.slug} className="h-10 w-full max-w-[140px] transition group-hover:scale-105" />
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-dark py-16 text-white">
        <div className="container-x">
          <p className="eyebrow !text-gold">{h.projectsEyebrow}</p>
          <h2 className="mt-2 text-3xl font-bold">{h.projectsTitle}</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 6).map((p) => (
              <li key={p.id} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                <p className="font-semibold">{pick(lang, p.title, p.titleEn)}</p>
                <p className="mt-1 text-sm text-white/70">{[p.brandName, p.unitType, p.units && t.units(p.units)].filter(Boolean).join(' · ')}</p>
              </li>
            ))}
          </ul>
          <Link href={href(lang, '/projects')} className="btn btn-on-dark mt-8">{h.allProjects}</Link>
        </div>
      </section>

      <section className="container-x py-16 text-center">
        <h2 className="text-3xl font-bold text-heading">{h.finalTitle}</h2>
        <p className="mt-2 text-muted">{h.finalBody}</p>
        <Link href={href(lang, '/contact')} className="btn btn-primary mt-6">{t.quoteCta}</Link>
      </section>
    </>
  )
}
