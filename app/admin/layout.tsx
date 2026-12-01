import type { Metadata } from 'next'
import localFont from 'next/font/local'
import '../globals.css'

const thai = localFont({
  src: [
    { path: '../fonts/Prompt-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/Prompt-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/Prompt-SemiBold.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/Prompt-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-thai',
  display: 'swap',
  fallback: ['Tahoma', 'sans-serif'],
})

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Airgo Admin' },
  robots: { index: false, follow: false },
}

// Separate root layout: the admin is Thai-only, always light, and never cached.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" data-theme="light" className={thai.variable} data-scroll-behavior="smooth">
      <body className="min-h-dvh bg-surface text-ink">{children}</body>
    </html>
  )
}
