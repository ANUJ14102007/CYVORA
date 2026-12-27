import type { Metadata, Viewport } from 'next'
import { Manrope, Sora } from 'next/font/google'
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'
import { AppShell } from '@/components/app-shell'
import './globals.css'
import { OrbitalBackground } from '@/components/orbital-background'

const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' })
const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: {
    default: 'CYVORA — Defensive security workspace',
    template: '%s · CYVORA',
  },
  description:
    'CYVORA turns public exploitation data and labelled training simulations into practical, evidence-backed defensive work: advisories, incident documentation and a grounded AI explainer.',
  applicationName: 'CYVORA',
  openGraph: {
    title: 'CYVORA — Defensive security workspace',
    description:
      'Public advisories, labelled training simulations and a grounded defensive AI assistant in one workspace.',
    type: 'website',
    siteName: 'CYVORA',
  },
}

export const viewport: Viewport = {
  themeColor: '#041018',
  colorScheme: 'dark',
  userScalable: true,
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies()
  const perf = cookieStore.get('cyvora_perf')?.value === 'lite' ? 'lite' : 'full'

  return (
    <html
      lang="en"
      data-perf={perf}
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${sora.variable} bg-background`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh font-sans text-foreground antialiased">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <div className="ambient" aria-hidden="true" /><OrbitalBackground />
        <AppShell initialPerf={perf}>{children}</AppShell>
      </body>
    </html>
  )
}
