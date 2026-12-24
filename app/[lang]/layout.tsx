import type { Metadata } from 'next'
import localFont from 'next/font/local'
import Script from 'next/script'
import { notFound } from 'next/navigation'
import '../globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { FloatingContact } from '@/components/FloatingContact'
import { JsonLd } from '@/components/JsonLd'
import { AttributionCapture } from '@/components/AttributionCapture'
import { Analytics } from '@/components/Analytics'
import { ThemeSync } from '@/components/ThemeSync'
import { company, fullAddress, lineHref, SITE_URL, INDEXABLE, AREA_SERVED_LD } from '@/lib/site'
import { alternates, getDict, hasLocale, locales } from '@/lib/i18n'

// Prompt (Cadson Demak, OFL) self-hosted from app/fonts — no Google Fonts request at runtime.
const thai = localFont({
  src: [
    { path: '../fonts/Prompt-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/Prompt-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/Prompt-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/Prompt-Bold.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/Prompt-ExtraBoldItalic.woff2', weight: '800', style: 'italic' },
  ],
  variable: '--font-thai',
  display: 'swap',
  fallback: ['Tahoma', 'sans-serif'],
})

export const dynamicParams = false
export const generateStaticParams = () => locales.map((lang) => ({ lang }))

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang)
  return {
    metadataBase: new URL(SITE_URL),
    ...(!INDEXABLE && { robots: { index: false, follow: false } }),
    title: { default: t.site.title, template: '%s | Airgo Pro-Tech' },
    description: t.site.description,
    openGraph: { type: 'website', locale: t.ogLocale, siteName: company.short },
    alternates: alternates(lang, '/'),
  }
}

// Runs before first paint so a stored dark/light choice never flashes.
const themeScript = `try{var t=localStorage.getItem('airgo-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDict(lang)

  const org = {
    '@context': 'https://schema.org',
    '@type': 'HVACBusiness',
    '@id': `${SITE_URL}/#business`,
    name: lang === 'en' ? company.nameEn : company.nameTh,
    alternateName: lang === 'en' ? company.nameTh : company.nameEn,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/airgo-protech-logo.png`,
    email: company.email,
    telephone: [company.phone, company.landline],
    foundingDate: String(company.founded),
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${company.address.street} ${company.address.subdistrict}`,
      addressLocality: company.address.district,
      addressRegion: company.address.province,
      postalCode: company.address.postalCode,
      addressCountry: 'TH',
    },
    hasMap: company.mapUrl,
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '08:00', closes: '17:00' }],
    areaServed: AREA_SERVED_LD,
    sameAs: [company.facebook, ...(company.lineId ? [lineHref(company.lineId)] : [])],
    brand: ['Daikin', 'Tasaki', 'Samsung', 'LG', 'Midea', 'Trane'].map((name) => ({ '@type': 'Brand', name })),
    description: `${t.site.orgDescription} ${fullAddress()}`,
  }

  return (
    <html lang={t.htmlLang} className={thai.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <Script id="theme" strategy="beforeInteractive">{themeScript}</Script>
      </head>
      <body className="site flex min-h-dvh flex-col bg-page text-ink">
        <JsonLd data={org} />
        <AttributionCapture />
        <Analytics />
        <ThemeSync />
        <Header lang={lang} />
        <main className="flex-1">{children}</main>
        <Footer lang={lang} />
        <FloatingContact lang={lang} />
      </body>
    </html>
  )
}
