import { Metadata } from 'next'
import AboutHeroAnimation from './AboutHeroAnimation'
import AboutStatsStrip from './AboutStatsStrip'
import AboutInteractiveSections from './AboutInteractiveSections'
import JsonLd from '@/components/seo/JsonLd'

export const metadata: Metadata = {
  title: 'Our 60-Year Story & Heritage | Chamanlal Raskadam Bhandar Dalsingsarai',
  description:
    'Founded in 1960 by Chamanlal Sah in Dalsingsarai, Samastipur, Bihar. Discover our 60+ year journey crafting Bihar’s most famous traditional Raskadam and pure milk mithai.',
  keywords: [
    'Chamanlal Sah story',
    'history of Chamanlal Raskadam',
    'famous sweet shop of Bihar history',
    'Dalsingsarai sweet history',
    'traditional sweetmakers Bihar',
    'authentic Raskadam origin',
  ],
  alternates: {
    canonical: 'https://chamanlal-raskadam-bhandar.vercel.app/about',
  },
  openGraph: {
    title: 'Our 60-Year Story — Chamanlal Raskadam Bhandar',
    description:
      'Discover the heritage of Chamanlal Sah and Bihar’s beloved Raskadam sweet shop in Dalsingsarai since 1960.',
    type: 'website',
    url: 'https://chamanlal-raskadam-bhandar.vercel.app/about',
    images: [
      {
        url: 'https://chamanlal-raskadam-bhandar.vercel.app/images/shop/interior.jpg',
        width: 1200,
        height: 800,
        alt: 'Chamanlal Raskadam Bhandar Heritage Sweet Shop in Dalsingsarai, Bihar',
      },
    ],
  },
}

export default function AboutPage() {
  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Chamanlal Raskadam Bhandar',
    description:
      'Heritage story of Chamanlal Raskadam Bhandar, founded in 1960 by Chamanlal Sah in Dalsingsarai, Bihar.',
    url: 'https://chamanlal-raskadam-bhandar.vercel.app/about',
    mainEntity: {
      '@type': 'Organization',
      name: 'Chamanlal Raskadam Bhandar',
      founder: {
        '@type': 'Person',
        name: 'Chamanlal Sah',
      },
      foundingDate: '1960',
      foundingLocation: {
        '@type': 'Place',
        name: 'Dalsingsarai, Samastipur, Bihar, India',
      },
    },
  }

  return (
    <main className="page-enter bg-cream-50/50" id="main-content">
      <JsonLd data={aboutSchema} />
      {/* ── 1. Hero Section (Animated & Theme-Blended) ── */}
      <section className="relative">
        <AboutHeroAnimation />
      </section>

      {/* ── 2. Floating Heritage Statistics Strip (Animated Glassmorphism) ── */}
      <AboutStatsStrip />

      {/* ── 3. Interactive Journey & Pillars Sections ── */}
      <AboutInteractiveSections />
    </main>
  )
}
