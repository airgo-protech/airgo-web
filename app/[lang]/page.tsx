import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBrands, getPopularProducts, getProjects } from '@/lib/catalog'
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
  const [products, brands, projects] = await Promise.all([getPopularProducts(8), getBrands(), getProjects()])
  return (
    <>
      {/* Design D: red poster band like the logo artwork, slanted bottom edge */}
      <section className="band-red pb-16 md:pb-24">
        <div className="container-x relative z-[1] grid items-center gap-10 pt-12 md:grid-cols-[1.15fr_1fr] md:pt-20">
          <div>
            <p className="eyebrow eyebrow-light">{h.eyebrow(company.founded)}</p>
            <h1 className="mt-5 text-[2.6rem] leading-[1.08] md:text-6xl"><span className="gold-text">{h.h1a}</span><br />{h.h1b}</h1>
            <p className="mt-5 max-w-xl text-lg text-white/85">{h.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={href(lang, '/contact')} className="btn btn-white">{h.ctaQuote}</Link>
              <Link href={href(lang, '/products')} className="btn btn-dark">{h.ctaProducts}</Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-[5/4] w-full max-w-lg">
            <div className="slab absolute inset-x-0 inset-y-[6%] [clip-path:polygon(20%_0,100%_0,80%_100%,0_100%)]" />
            {products[0]?.images[0] && <Image src={products[0].images[0]} alt={`${products[0].brand.name} ${products[0].model}`} fill preload sizes="(min-width:768px) 40vw, 90vw" className="object-contain p-[12%] drop-shadow-xl" />}
          </div>
        </div>
        <dl className="container-x relative z-[1] mt-10 grid grid-cols-2 gap-x-6 gap-y-5 md:mt-12 md:grid-cols-4">
          {h.stats.map(([n, label]) => (
            <div key={n}><dt className="gold-text text-3xl font-extrabold italic">{n}</dt><dd className="text-sm text-white/75">{label}</dd></div>
          ))}
        </dl>
      </section>

      <section className="container-x py-16">
        <p className="eyebrow">{h.servicesEyebrow}</p>
        <h2 className="mt-3 text-3xl font-bold text-heading">{h.servicesTitle}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {h.paths.map((p) => (
            <Link key={p.path} href={href(lang, p.path)} className="cut group relative border border-rule bg-card p-6 transition hover:border-brand after:absolute after:inset-x-0 after:bottom-0 after:h-1.5 after:origin-left after:scale-x-0 after:bg-brand-fill after:transition hover:after:scale-x-100">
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
              <p className="eyebrow">{h.popularEyebrow}</p>
              <h2 className="mt-3 text-3xl font-bold text-heading">{h.popularTitle}</h2>
              <p className="mt-1 text-muted">{h.popularBody}</p>
            </div>
            <Link href={href(lang, '/products')} className="btn btn-ghost">{h.allModels}</Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {products.map((p) => <ProductCard key={p.id} lang={lang} {...p} brandName={p.brand.name} />)}
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <p className="eyebrow">{h.brandsEyebrow}</p>
        <h2 className="mt-3 text-3xl font-bold text-heading">{h.brandsTitle}</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((b) => (
            <Link key={b.slug} href={href(lang, `/brands/${b.slug}`)} aria-label={b.name} title={b.name}
              className={`cut logo-tile group grid h-24 place-items-center border px-5 transition hover:-translate-y-0.5 hover:shadow-lg ${b.featured ? 'border-tasaki ring-2 ring-tasaki/30' : 'border-rule hover:border-brand'}`}>
              <BrandLogo name={b.name} logo={b.logo} slug={b.slug} className="h-10 w-full max-w-[140px] transition group-hover:scale-105" />
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-dark py-16 text-white">
        <div className="container-x">
          <p className="eyebrow eyebrow-gold">{h.projectsEyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold">{h.projectsTitle}</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 6).map((p) => (
              <li key={p.id} className="cut bg-white/5 p-5 ring-1 ring-white/10">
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
