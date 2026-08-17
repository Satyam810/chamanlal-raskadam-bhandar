import { Metadata } from 'next'
import AboutHeroAnimation from './AboutHeroAnimation'
import AboutStatsStrip from './AboutStatsStrip'
import AboutInteractiveSections from './AboutInteractiveSections'

export const metadata: Metadata = {
  title: 'About Us — Over 60 Years of Sweet Tradition | Chamanlal Raskadam Bhandar',
  description:
    'Discover the legacy of Chamanlal Raskadam Bhandar. For over 60 years since 1960, we have been crafting authentic traditional sweets and our signature Raskadam in Dalsingsarai, Bihar.',
}

export default function AboutPage() {
  return (
    <main className="page-enter bg-cream-50/50" id="main-content">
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
