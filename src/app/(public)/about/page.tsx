import { Metadata } from 'next'
import AboutHeroAnimation from './AboutHeroAnimation'
import AboutStatsStrip from './AboutStatsStrip'
import AboutInteractiveSections from './AboutInteractiveSections'
import { JsonLd, generateBreadcrumbSchema } from '@/components/seo/JsonLd'

export const metadata: Metadata = {
  title: 'About Our Heritage | Chamanlal Raskadam Bhandar',
  description:
    'Discover the legacy of Chamanlal Raskadam Bhandar. Founded by Chamanlal Sah, we have been crafting authentic traditional sweets and signature Raskadam in Dalsingsarai, Bihar.',
  alternates: {
    canonical: 'https://chamanlal-raskadam-bhandar.vercel.app/about',
  },
  openGraph: {
    title: 'About Our Heritage Since 1960 | Chamanlal Raskadam Bhandar',
    description:
      'Over 60 years of sweetmaking excellence in Dalsingsarai, Bihar. The authentic story of Chamanlal Raskadam Bhandar.',
    url: 'https://chamanlal-raskadam-bhandar.vercel.app/about',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Chamanlal Raskadam Bhandar — Heritage Since 1960',
    description:
      'The story behind the famous Raskadam and traditional sweetmaking in Dalsingsarai, Bihar.',
  },
}

export default function AboutPage() {
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
  ])

  return (
    <main className="page-enter bg-cream-50/50" id="main-content">
      {/* Schema.org Structured Data */}
      <JsonLd data={breadcrumbSchema} />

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
