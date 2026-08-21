import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { MapPin, Clock, Phone, ChevronRight, Star, ExternalLink, MessageCircle } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import HomeHeroSection from './HomeHeroSection'
import HomeSpotlightSection from './HomeSpotlightSection'
import HomeStorySection from './HomeStorySection'
import HomeCtaSection from './HomeCtaSection'
import {
  getBusinessSettings,
  getFeaturedProducts,
  getBusinessHours,
} from '@/lib/supabase/queries'
import { getDayName, getWhatsAppUrl } from '@/lib/utils'
import type { BusinessHour } from '@/types'
import {
  JsonLd,
  generateLocalBusinessSchema,
  generateWebSiteSchema,
  generateOrganizationSchema,
} from '@/components/seo/JsonLd'

export const metadata: Metadata = {
  title: 'Chamanlal Raskadam Bhandar | Famous Traditional Sweets in Dalsingsarai, Bihar',
  description:
    'Authentic traditional Indian sweets crafted fresh daily since 1960. Famous for our signature Raskadam, pure ghee ladoos, and festive mithai in Dalsingsarai, Samastipur.',
  alternates: {
    canonical: 'https://chamanlal-raskadam-bhandar.vercel.app',
  },
  openGraph: {
    title: 'Chamanlal Raskadam Bhandar — Famous Sweets of Dalsingsarai',
    description:
      'Legendary sweet shop in Dalsingsarai, Bihar with over 60 years of heritage. Handcrafted daily fresh Raskadam and traditional sweets.',
    url: 'https://chamanlal-raskadam-bhandar.vercel.app',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Chamanlal Raskadam Bhandar | Sweets Shop Dalsingsarai',
    description:
      'Fresh handcrafted Raskadam & traditional mithai since 1960 in Dalsingsarai, Bihar.',
  },
}

// Derive hours display from businessHours
function getHoursDisplay(hours: BusinessHour[]): string {
  const openDays = hours.filter((h) => h.is_open)
  if (openDays.length === 0) return 'Mon–Sun: 10:00 AM – 8:00 PM'

  const first = openDays[0]!
  const last = openDays[openDays.length - 1]!

  const openTime = first.open_time ? formatHour(first.open_time) : '10:00 AM'
  const closeTime = last.close_time ? formatHour(last.close_time) : '8:00 PM'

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
    businessSettings.address ?? 'Dalsingsarai - Samastipur Rd, 32 No. Ghumti, Dalsingsarai, Bihar - 848114'
  const phone = businessSettings.mobile || '7947135880'
  const whatsapp = businessSettings.whatsapp || '7947135880'
  const mapsUrl =
    businessSettings.google_maps_url ||
    'https://share.google/7WP6dyHjFCh6PRlzj'

  const localBusinessSchema = generateLocalBusinessSchema(businessSettings, businessHours)
  const webSiteSchema = generateWebSiteSchema()
  const organizationSchema = generateOrganizationSchema(businessSettings)

  return (
    <div className="page-enter">
      {/* Schema.org Structured Data */}
      <JsonLd data={localBusinessSchema} />
      <JsonLd data={webSiteSchema} />
      <JsonLd data={organizationSchema} />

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
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300 hover:text-amber-100 hover:underline pt-0.5"
                  >
                    <MessageCircle size={13} className="text-amber-400" />
                    <span>Inquire on WhatsApp →</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. Order CTA Banner (Animated & Rich) ── */}
      <HomeCtaSection />
    </div>
  )
}
