import type { Metadata, Viewport } from 'next'
import { Yeseva_One, DM_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import JsonLd, { getLocalBusinessSchema, getWebSiteSchema } from '@/components/seo/JsonLd'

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
  themeColor: '#1a1411',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

const siteUrl = 'https://chamanlal-raskadam-bhandar.vercel.app'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Chamanlal Raskadam Bhandar — Famous Sweet Shop in Dalsingsarai, Bihar | Chamanlal Sah',
    template: '%s | Chamanlal Raskadam Bhandar — Dalsingsarai, Bihar',
  },
  description:
    'Chamanlal Raskadam Bhandar (Chamanlal Sah) is the iconic 60+ year heritage sweet shop on Dalsingsarai-Samastipur Road, Bihar. Legendary for authentic fresh-daily Raskadam, Gulab Jamun, Laddu, Khoya Barfi & traditional Indian mithai. Order sweets online for pickup or delivery.',
  keywords: [
    // Brand & Variations
    'Chamanlal Raskadam',
    'Chamanlal Raskadam Bhandar',
    'Chamanlal Sah',
    'Chamanlal Sah Raskadam Shop',
    'Chaman Sah Raskadam',
    'Chaman Lal Raskadam',
    'Chamanlal Mithai Bhandar',
    'चमनलाल रसकदम भंडार',
    'चमनलाल साह',
    // Local Dalsingsarai & Samastipur
    'sweet shop in Dalsingsarai',
    'best sweets in Dalsingsarai',
    'famous sweet shop Dalsingsarai',
    'Dalsingsarai sweet shop',
    'Dalsinghsarai sweets',
    'Samastipur sweet shop',
    'famous sweet shop in Samastipur',
    'best mithai in Samastipur',
    'Dalsingsarai Samastipur Road sweets',
    // Proximity & Near Me Intent
    'sweets near me',
    'sweet shop near me',
    'mithai shop near me',
    'hotel near me Dalsingsarai',
    'food near me Dalsingsarai',
    'restaurants near me Dalsingsarai',
    'best food in Dalsingsarai',
    // Bihar Regional
    'famous sweet shop of Bihar',
    'famous sweets of Bihar',
    'best Raskadam in Bihar',
    'authentic Raskadam Bihar',
    'traditional sweets Bihar',
    'Bihari mithai',
    'famous sweet of Samastipur Bihar',
    // Products & Sweets
    'Raskadam',
    'Ras Kadam',
    'Gulab Jamun',
    'Besan Ladoo',
    'Motichoor Ladoo',
    'Khoya Barfi',
    'Kaju Katli',
    'Jalebi',
    'fresh mithai online',
    'order sweets online Dalsingsarai',
    'sweet box delivery Bihar',
  ],
  authors: [{ name: 'Chamanlal Raskadam Bhandar', url: siteUrl }],
  creator: 'Chamanlal Raskadam Bhandar',
  publisher: 'Chamanlal Raskadam Bhandar',
  formatDetection: {
    telephone: true,
    address: true,
    email: true,
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  alternates: {
    canonical: siteUrl,
    languages: {
      'en-IN': siteUrl,
      'hi-IN': siteUrl,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'Chamanlal Raskadam Bhandar — Dalsingsarai',
    title: 'Chamanlal Raskadam Bhandar — Legendary Sweet Shop in Dalsingsarai, Bihar',
    description:
      'Iconic 60+ year heritage sweet shop in Dalsingsarai, Bihar founded by Chamanlal Sah. Famous for our signature fresh-daily Raskadam, Gulab Jamun, Laddu and authentic mithai.',
    images: [
      {
        url: `${siteUrl}/images/sweets/raskadam.jpg`,
        width: 1200,
        height: 630,
        alt: 'Chamanlal Raskadam Bhandar — Signature Fresh Raskadam in Dalsingsarai, Bihar',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Chamanlal Raskadam Bhandar — Famous Sweet Shop in Dalsingsarai, Bihar',
    description:
      'Legendary 60+ year sweet shop in Dalsingsarai, Bihar. Famous for our authentic fresh-daily Raskadam & traditional Indian mithai.',
    images: [`${siteUrl}/images/sweets/raskadam.jpg`],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  category: 'Food & Drink',
  other: {
    'geo.region': 'IN-BR',
    'geo.placename': 'Dalsingsarai, Samastipur, Bihar, India',
    'geo.position': '25.6667;85.8333',
    ICBM: '25.6667, 85.8333',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const localBusinessSchema = getLocalBusinessSchema()
  const webSiteSchema = getWebSiteSchema()

  return (
    <html lang="en" className={`${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`}>
      <head>
        <JsonLd data={localBusinessSchema} />
        <JsonLd data={webSiteSchema} />
      </head>
      <body>{children}</body>
    </html>
  )
}
