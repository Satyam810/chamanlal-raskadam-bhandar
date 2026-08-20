import type { Metadata, Viewport } from 'next'
import { Yeseva_One, DM_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const fontDisplay = Yeseva_One({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const fontBody = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

const fontMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: '#1a1411', // --color-warm-900 equivalent
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5, // allows users to zoom for accessibility, but stops automatic form zoom if font-size < 16px is avoided, but actually iOS zooms if font-size < 16px. We have font-size 16px on inputs anyway. We can set maximumScale to 5 to allow a11y.
}

export const metadata: Metadata = {
  metadataBase: new URL('https://chamanlal-raskadam-bhandar.vercel.app'),
  title: {
    default: 'Chamanlal Raskadam Bhandar',
    template: '%s | Chamanlal Raskadam Bhandar',
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  description:
    'Chamanlal Raskadam Bhandar — A legendary sweet shop in Dalsingsarai, Bihar. Famous for our signature fresh-daily Raskadam and traditional sweets crafted with care.',
  keywords: ['Raskadam', 'sweets', 'mithai', 'Dalsingsarai', 'Bihar', 'Chamanlal', 'traditional sweets'],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'Chamanlal Raskadam Bhandar',
    title: 'Chamanlal Raskadam Bhandar',
    description:
      'A legendary sweet shop in Dalsingsarai, Bihar. Famous for our signature fresh-daily Raskadam.',
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'LRz2LsE1jLINIObUQnMqiOuTpFoLGiwq4W8FCpQphXY',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
