import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { MapPin, Clock, Phone, ChevronRight, Star, ExternalLink, MessageCircle } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import HomeHeroSection from './HomeHeroSection'
import HomeSpotlightSection from './HomeSpotlightSection'
import HomeStorySection from './HomeStorySection'
import {
  getBusinessSettings,
  getFeaturedProducts,
  getBusinessHours,
} from '@/lib/supabase/queries'
import { getDayName, getWhatsAppUrl } from '@/lib/utils'
import type { BusinessHour } from '@/types'

import JsonLd from '@/components/seo/JsonLd'

export const metadata: Metadata = {
  title: 'Chamanlal Raskadam Bhandar — Famous Sweet Shop in Dalsingsarai, Bihar | Chamanlal Sah',
  description:
    'Discover Bihar’s legendary 60+ year sweet shop: Chamanlal Raskadam Bhandar (Chamanlal Sah) on Dalsingsarai-Samastipur Road. Famous for fresh-daily authentic Raskadam, Gulab Jamun, Laddu & traditional mithai. Order online for pickup or delivery.',
  keywords: [
    'Chamanlal Raskadam',
    'Chamanlal Sah Raskadam Shop',
    'sweet shop in Dalsingsarai',
    'famous sweet shop of Bihar',
    'best sweets in Samastipur',
    'sweets near me',
    'hotel near me Dalsingsarai',
    'Dalsingsarai sweet shop',
    'famous Raskadam Bihar',
  ],
  alternates: {
    canonical: 'https://chamanlal-raskadam-bhandar.vercel.app',
  },
  openGraph: {
    title: 'Chamanlal Raskadam Bhandar — The Taste of Dalsingsarai, Bihar',
    description:
      'Legendary sweet shop in Dalsingsarai, Bihar with over 60 years of heritage. Famous for our fresh-daily Raskadam.',
    type: 'website',
    url: 'https://chamanlal-raskadam-bhandar.vercel.app',
    images: [
      {
        url: 'https://chamanlal-raskadam-bhandar.vercel.app/images/sweets/raskadam.jpg',
        width: 1200,
        height: 630,
        alt: 'Chamanlal Raskadam Bhandar — Fresh Raskadam in Dalsingsarai, Bihar',
      },
    ],
  },
}

// Derive hours display from businessHours
function getHoursDisplay(hours: BusinessHour[]): string {
  const openDays = hours.filter((h) => h.is_open)
  if (openDays.length === 0) return 'Mon–Sun: 8:00 AM – 9:00 PM'

  const first = openDays[0]!
  const last = openDays[openDays.length - 1]!

  const openTime = first.open_time ? formatHour(first.open_time) : '8:00 AM'
  const closeTime = last.close_time ? formatHour(last.close_time) : '9:00 PM'

  const firstDayAbbr = getDayName(first.day_of_week).slice(0, 3)
  const lastDayAbbr = getDayName(last.day_of_week).slice(0, 3)

  return `${firstDayAbbr}–${lastDayAbbr}: ${openTime} – ${closeTime}`
}

function formatHour(time: string): string {
  const [hStr, mStr] = time.split(':')
  const h = parseInt(hStr ?? '0', 10)
  const m = parseInt(mStr ?? '0', 10)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h
  return m === 0 ? `${displayH}:00 ${suffix}` : `${displayH}:${mStr} ${suffix}`
}

export default async function HomePage() {
  const businessSettings = await getBusinessSettings()
  const businessHours = await getBusinessHours()
  const featuredProducts = await getFeaturedProducts()

  const hoursDisplay = getHoursDisplay(businessHours)
  const address =
    businessSettings.address ?? 'Dalsingsarai-Samastipur Road, Dalsingsarai, Bihar'
  const phone = businessSettings.mobile || null
  const whatsapp = businessSettings.whatsapp || null
  const mapsUrl =
    businessSettings.google_maps_url ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      'Chamanlal Raskadam Bhandar Dalsingsarai Bihar'
    )}`

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is the most famous sweet of Chamanlal Raskadam Bhandar in Dalsingsarai?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Chamanlal Raskadam Bhandar is celebrated across Bihar for its signature Raskadam — a traditional sweet featuring a soft inner rasgulla encased in rich, caramelised khoya and rolled in roasted poppy seeds.',
        },
      },
      {
        '@type': 'Question',
        name: 'Where is Chamanlal Sah Raskadam Shop located in Bihar?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Chamanlal Raskadam Bhandar is located on Dalsingsarai-Samastipur Road, Dalsingsarai, Samastipur district, Bihar 848114, easily accessible from the Dalsingsarai Railway Station and Main Market.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I order sweets online from Chamanlal Raskadam Bhandar for pickup or delivery?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, you can order fresh sweets online directly through our website for fast store pickup or local delivery across Dalsingsarai and surrounding areas in Samastipur.',
        },
      },
      {
        '@type': 'Question',
        name: 'What are the opening hours of Chamanlal Raskadam Bhandar?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Chamanlal Raskadam Bhandar is open every day from Monday to Sunday, 8:00 AM to 9:00 PM.',
        },
      },
      {
        '@type': 'Question',
        name: 'How long has Chamanlal Raskadam Bhandar been serving sweets in Bihar?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Founded by Chamanlal Sah in 1960, Chamanlal Raskadam Bhandar has over 60 years of heritage crafting traditional Bihari and Indian sweets.',
        },
      },
    ],
  }

  return (
    <div className="page-enter">
      <JsonLd data={faqSchema} />
      {/* ── 1. Hero Section (Animated & Framed) ── */}
      <HomeHeroSection />

      {/* ── 2. Signature Raskadam Spotlight (Interactive) ── */}
      <HomeSpotlightSection />

      {/* ── 3. Featured Sweets ── */}
      <section className="section-padding bg-surface">
        <div className="container-main">
          {/* Section header */}
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10 sm:mb-12">
            <div>
              <div className="section-tag mb-2">Our Sweets</div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-warm-900 leading-tight">
                A Selection of Favourites
              </h2>
              <p className="text-warm-600 text-sm sm:text-base mt-2 max-w-xl">
                From our signature Raskadam to classic Indian mithai — handcrafted fresh daily with time-honoured recipes.
              </p>
            </div>
            <Link
              href="/menu"
              className="btn btn-ghost text-brand font-bold text-sm inline-flex items-center gap-1 hover:text-brand-dark transition-colors"
            >
              <span>View Full Menu</span>
              <ChevronRight size={16} />
            </Link>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Bottom Menu CTA */}
          <div className="text-center mt-12 pt-8 border-t border-amber-100/80">
            <p className="text-warm-600 text-sm mb-4">
              Explore our complete selection of fresh Bihar sweets & celebration boxes
            </p>
            <Link
              href="/menu"
              className="btn btn-primary btn-lg rounded-xl shadow-brand text-sm font-bold inline-flex items-center gap-2"
            >
              <span>View Complete Sweets Menu</span>
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── 4. Brand Story Section (Animated 3-Pillar Component) ── */}
      <HomeStorySection />

      {/* ── 5. Shop Info Strip (Structured Luxury Cards) ── */}
      <section className="bg-[#191009] text-cream-100 py-8 sm:py-10 border-y border-amber-950/60">
        <div className="container-main">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {/* Address Card */}
            <div className="p-4 sm:p-5 rounded-xl bg-white/[0.04] border border-white/10 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-brand/20 border border-brand/40 flex items-center justify-center text-amber-300 shrink-0">
                <MapPin size={18} />
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Shop Location
                </div>
                <div className="text-xs sm:text-sm text-cream-100 font-medium leading-relaxed">
                  {address}
                </div>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 hover:text-white transition-colors pt-0.5"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink size={11} />
                </a>
              </div>
            </div>

            {/* Hours Card */}
            <div className="p-4 sm:p-5 rounded-xl bg-white/[0.04] border border-white/10 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-brand/20 border border-brand/40 flex items-center justify-center text-amber-300 shrink-0">
                <Clock size={18} />
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Opening Hours
                </div>
                <div className="text-xs sm:text-sm text-cream-100 font-medium leading-relaxed">
                  {hoursDisplay}
                </div>
                <div className="flex items-center gap-1.5 pt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[11px] text-emerald-300 font-medium">
                    Open Every Day for Fresh Sweets
                  </span>
                </div>
              </div>
            </div>

            {/* Contact Card */}
            <div className="p-4 sm:p-5 rounded-xl bg-white/[0.04] border border-white/10 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-brand/20 border border-brand/40 flex items-center justify-center text-amber-300 shrink-0">
                <Phone size={18} />
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Direct Inquiries
                </div>
                {phone ? (
                  <a
                    href={`tel:${phone.replace(/\s+/g, '')}`}
                    className="text-xs sm:text-sm text-cream-100 hover:text-amber-300 transition-colors font-medium block"
                  >
                    +91 {phone}
                  </a>
                ) : (
                  <div className="text-xs sm:text-sm text-cream-200">
                    Dalsingsarai Shop Line
                  </div>
                )}
                {whatsapp && (
                  <a
                    href={getWhatsAppUrl(
                      whatsapp,
                      'Hello! I would like to inquire about sweets from Chamanlal Raskadam Bhandar.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#25D366] hover:underline pt-0.5"
                  >
                    <MessageCircle size={12} />
                    <span>Chat on WhatsApp →</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. Order CTA Banner ── */}
      <section className="bg-gradient-to-r from-brand via-amber-600 to-brand text-white py-9 sm:py-12 relative overflow-hidden">
        {/* Ambient background rings */}
        <div
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-2xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-black/10 blur-2xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="container-narrow text-center relative z-10 space-y-3">
          <div className="flex justify-center gap-1 text-amber-200">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} size={15} fill="currentColor" />
            ))}
          </div>

          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            Ready to Taste the Tradition?
          </h2>

          <p className="text-cream-100 text-xs sm:text-sm md:text-base leading-relaxed max-w-lg mx-auto">
            Browse our full menu, choose your favourite sweets, and order for quick store pickup or delivery across Dalsingsarai.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/menu"
              className="btn btn-md bg-white text-brand hover:bg-cream-100 font-bold rounded-xl shadow-md text-xs sm:text-sm inline-flex items-center gap-1.5 h-10 px-5"
            >
              <span>Order Online Now</span>
              <ChevronRight size={15} />
            </Link>
            <Link
              href="/about"
              className="btn btn-md bg-white/15 hover:bg-white/25 text-white border border-white/40 font-semibold rounded-xl text-xs sm:text-sm h-10 px-5"
            >
              Learn Our 60-Year Story
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
