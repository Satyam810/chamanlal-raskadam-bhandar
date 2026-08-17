import React from 'react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, Clock, Phone, ChevronRight, Star, Sunrise, BookOpen, Leaf } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import {
  getBusinessSettings,
  getFeaturedProducts,
  getBusinessHours,
} from '@/lib/supabase/queries'
import { getDayName } from '@/lib/utils'
import type { BusinessHour } from '@/types'

export const metadata: Metadata = {
  title: 'Chamanlal Raskadam Bhandar — 60+ Years of Heritage in Dalsingsarai',
  description:
    'Chamanlal Raskadam Bhandar — A legendary sweet shop in Dalsingsarai, Bihar with over 60 years of heritage. Famous for our signature fresh-daily Raskadam and traditional sweets.',
  openGraph: {
    title: 'Chamanlal Raskadam Bhandar — The Taste of Dalsingsarai',
    description:
      'A legendary sweet shop in Dalsingsarai, Bihar with over 60 years of heritage. Famous for our fresh-daily Raskadam.',
    type: 'website',
  },
}

// Derive hours display from businessHours
function getHoursDisplay(hours: BusinessHour[]): string {
  const openDays = hours.filter((h) => h.is_open)
  if (openDays.length === 0) return 'Hours not available'

  const first = openDays[0]!
  const last = openDays[openDays.length - 1]!

  const openTime = first.open_time
    ? formatHour(first.open_time)
    : '—'
  const closeTime = last.close_time
    ? formatHour(last.close_time)
    : '—'

  const firstDayAbbr = getDayName(first.day_of_week).slice(0, 3)
  const lastDayAbbr = getDayName(last.day_of_week).slice(0, 3)

  return `${firstDayAbbr}–${lastDayAbbr}, ${openTime} – ${closeTime}`
}

function formatHour(time: string): string {
  const [hStr, mStr] = time.split(':')
  const h = parseInt(hStr ?? '0', 10)
  const m = parseInt(mStr ?? '0', 10)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h
  return m === 0 ? `${displayH} ${suffix}` : `${displayH}:${mStr} ${suffix}`
}

export default async function HomePage() {
  const businessSettings = await getBusinessSettings()
  const businessHours = await getBusinessHours()
  const featuredProducts = await getFeaturedProducts()

  const hoursDisplay = getHoursDisplay(businessHours)
  const address = businessSettings.address ?? 'Dalsingsarai, Bihar'
  const contact = businessSettings.mobile ?? businessSettings.whatsapp

  return (
    <div className="page-enter">
      {/* ============================================================
          1. HERO SECTION
          ============================================================ */}
      <section className="relative overflow-hidden bg-cream-50 pt-24 pb-16 lg:pt-32 lg:pb-24">
        <div className="container-main relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left — Typography & Brand */}
            <div className="lg:col-span-7 flex flex-col justify-center animate-slide-up">
              
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-3 mb-6">
                <span className="w-8 h-[2px] bg-brand rounded-full"></span>
                <span className="text-[0.8125rem] font-bold tracking-[0.2em] uppercase text-brand">
                  Over 60 Years of Heritage
                </span>
              </div>

              {/* Main headline */}
              <h1 className="font-display text-[clamp(3rem,8vw,5.5rem)] leading-[1.05] text-warm-dark tracking-[-0.02em] mb-4 delay-100 animate-slide-up">
                The Taste of<br />
                <span className="text-brand">Dalsingsarai</span>
              </h1>

              {/* Sub-headline */}
              <p className="font-display text-[clamp(1.25rem,2.5vw,1.75rem)] text-saffron-600 mb-6 tracking-[-0.01em] delay-200 animate-slide-up">
                Chamanlal Raskadam Bhandar
              </p>

              {/* Body text */}
              <p className="text-[clamp(1rem,1.25vw,1.125rem)] text-text-muted leading-relaxed max-w-[46ch] mb-8 delay-300 animate-slide-up">
                For six decades, we have crafted traditional Indian sweets with the same care and recipes passed
                through generations. Every piece is made fresh, every single day.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mb-12 delay-400 animate-slide-up">
                <Link href="/menu" className="btn btn-primary btn-lg shadow-brand w-full sm:w-auto min-h-[52px] text-[1.0625rem]">
                  Order Sweets Online
                </Link>
                <Link href="#our-story" className="btn btn-ghost btn-lg w-full sm:w-auto text-warm-600 hover:text-brand font-medium">
                  Discover our story <ChevronRight size={18} />
                </Link>
              </div>

              {/* Trust indicators */}
              <div className="flex gap-8 sm:gap-12 pt-8 border-t border-cream-200 delay-500 animate-slide-up">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[0.75rem] uppercase tracking-[0.12em] font-bold text-brand">Quality</span>
                  <span className="text-[0.9375rem] font-medium text-warm-800">Pure Ingredients</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[0.75rem] uppercase tracking-[0.12em] font-bold text-brand">Process</span>
                  <span className="text-[0.9375rem] font-medium text-warm-800">Made Fresh Daily</span>
                </div>
              </div>
            </div>

            {/* Right — Hero Image */}
            <div className="lg:col-span-5 relative w-full flex justify-center animate-fade-in delay-200">
              <div className="relative w-full aspect-[4/5] max-w-[460px] mx-auto rounded-[2rem] overflow-hidden shadow-xl border border-cream-200 bg-saffron-100">
                <Image
                  src="/images/sweets/raskadam.jpg"
                  alt="Raskadam — The signature sweet of Chamanlal Raskadam Bhandar"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
                <div className="placeholder-notice">Placeholder Image</div>
                
                {/* Elegant inner shadow for depth */}
                <div className="absolute inset-0 shadow-[inset_0_0_120px_rgba(44,24,16,0.2)] pointer-events-none" aria-hidden="true" />
              </div>
              
            </div>
            
          </div>
        </div>
      </section>

      {/* ============================================================
          2. RASKADAM SPOTLIGHT
          ============================================================ */}
      <section
        className="section-padding"
        style={{ backgroundColor: 'var(--color-saffron-50)' }}
      >
        <div className="container-main">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Image — left on this section */}
            <div className="relative order-last lg:order-first">
              <div
                style={{
                  position: 'relative',
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                  aspectRatio: '1 / 1',
                  boxShadow: 'var(--shadow-xl)',
                  backgroundColor: 'var(--color-cream-100)',
                  maxWidth: '480px',
                  marginInline: 'auto',
                }}
              >
                <Image
                  src="/images/sweets/raskadam.jpg"
                  alt="Raskadam close-up — handcrafted daily [Placeholder Image]"
                  fill
                  sizes="(max-width: 1024px) 90vw, 480px"
                  style={{ objectFit: 'cover' }}
                />
                <div className="placeholder-notice">Placeholder Image</div>

                {/* Available today badge */}
                <div
                  style={{
                    position: 'absolute',
                    top: '1.25rem',
                    right: '1.25rem',
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: 'var(--radius-full)',
                    padding: '0.625rem 1rem',
                    boxShadow: 'var(--shadow-md)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    border: '1px solid var(--color-saffron-200)',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: 'hsl(142, 60%, 40%)',
                      flexShrink: 0,
                      animation: 'pulse 2s ease-in-out infinite',
                    }}
                  />
                  <style>{`
                    @keyframes pulse {
                      0%, 100% { opacity: 1; transform: scale(1); }
                      50% { opacity: 0.5; transform: scale(1.2); }
                    }
                  `}</style>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--color-warm-800)',
                    }}
                  >
                    Available Daily
                  </span>
                </div>
              </div>
            </div>

            {/* Text — right */}
            <div>
              <div className="section-tag">Our Signature Sweet</div>
              <h2 className="section-title" style={{ marginBottom: '1rem' }}>
                Raskadam
              </h2>
              <p
                style={{
                  fontSize: 'clamp(0.9375rem, 1.5vw, 1.0625rem)',
                  color: 'var(--color-text-muted)',
                  lineHeight: 1.75,
                  marginBottom: '1.25rem',
                }}
              >
                Made fresh every morning, our Raskadam is the heart of Chamanlal Raskadam
                Bhandar. Crafted from the finest khoya using a traditional process, each
                piece is hand-shaped and prepared in small batches — so you always get
                it at its very best.
              </p>
              <p
                style={{
                  fontSize: '0.9375rem',
                  color: 'var(--color-text-muted)',
                  lineHeight: 1.75,
                  marginBottom: '2rem',
                }}
              >
                No preservatives, no shortcuts. Just honest craftsmanship that has made
                this sweet the pride of Dalsingsarai.
              </p>

              {/* Feature pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem', marginBottom: '2rem' }}>
                {['Handcrafted', 'Fresh Daily', 'No Preservatives', 'Pure Khoya'].map((tag) => (
                  <span key={tag} className="badge badge-brand" style={{ fontSize: '0.8125rem' }}>
                    {tag}
                  </span>
                ))}
              </div>

              <Link
                href="/menu?category=raskadam"
                className="btn btn-primary btn-lg"
                style={{ display: 'inline-flex' }}
              >
                View Raskadam
                <ChevronRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          3. FEATURED SWEETS
          ============================================================ */}
      <section className="section-padding" style={{ backgroundColor: 'var(--color-surface)' }}>
        <div className="container-main">
          {/* Section header */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1rem',
              marginBottom: '2.5rem',
            }}
          >
            <div>
              <div className="section-tag">Our Sweets</div>
              <h2 className="section-title">A Selection of Favourites</h2>
              <p className="section-subtitle" style={{ marginTop: '0.5rem' }}>
                From our signature Raskadam to classic Indian mithai — made fresh daily with
                time-honoured recipes.
              </p>
            </div>
            <Link
              href="/menu"
              className="btn btn-ghost"
              style={{ color: 'var(--color-brand)', fontWeight: 600, whiteSpace: 'nowrap' }}
            >
              View Full Menu
              <ChevronRight size={16} />
            </Link>
          </div>

          {/* Cards — horizontal scroll on mobile, grid on desktop */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Bottom CTA */}
          <div
            style={{
              textAlign: 'center',
              marginTop: '3rem',
              paddingTop: '2rem',
              borderTop: '1px solid var(--color-border)',
            }}
          >
            <p
              style={{
                color: 'var(--color-text-muted)',
                marginBottom: '1rem',
                fontSize: '0.9375rem',
              }}
            >
              See our complete selection of traditional Indian sweets
            </p>
            <Link href="/menu" className="btn btn-primary btn-lg">
              View Full Menu
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================
          4. BRAND STORY SECTION
          ============================================================ */}
      <section
        id="our-story"
        className="section-padding"
        style={{ backgroundColor: 'var(--color-cream-50)' }}
      >
        <div className="container-main">
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              maxWidth: '800px',
              marginInline: 'auto',
              gap: '2rem',
            }}
          >
            {/* Story text */}
            <div className="flex flex-col items-center">
              <div className="section-tag mb-4">Our Story</div>
              <h2 className="section-title mb-6">
                60+ Years of <span style={{ color: 'var(--color-brand)' }}>Sweetness</span>
              </h2>

              <p
                style={{
                  fontSize: '1.0625rem',
                  color: 'var(--color-text-muted)',
                  lineHeight: 1.8,
                  marginBottom: '1.25rem',
                }}
              >
                For over 60 years, Chamanlal Raskadam Bhandar has stood on the Dalsingsarai–Samastipur Road as
                more than just a sweet shop. It is a part of the community's legacy — a place where families have
                come for generations to celebrate milestones, mark festivals, and simply enjoy the
                comfort of a familiar taste.
              </p>
              <p
                style={{
                  fontSize: '1.0625rem',
                  color: 'var(--color-text-muted)',
                  lineHeight: 1.8,
                  marginBottom: '2rem',
                }}
              >
                Our craft rests on three unwavering commitments: using quality ingredients,
                following traditional recipes without compromise, and making everything
                fresh on the day it is sold.
              </p>
            </div>

            {/* Three pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left mt-4">
              {[
                {
                  icon: <Sunrise size={24} className="text-brand" />,
                  title: 'Fresh Daily',
                  desc: 'Every sweet is prepared the morning it is sold. No day-old stock, ever.',
                },
                {
                  icon: <BookOpen size={24} className="text-brand" />,
                  title: 'Traditional Recipe',
                  desc: 'Recipes handed down with care — untouched because perfection needs no update.',
                },
                {
                  icon: <Leaf size={24} className="text-brand" />,
                  title: 'Quality Ingredients',
                  desc: 'Sourced with diligence. Pure khoya, fine sugar, and wholesome nuts in every batch.',
                },
              ].map((pillar) => (
                <div
                  key={pillar.title}
                  className="flex flex-col gap-4 p-6 rounded-2xl bg-white border border-border shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 rounded-xl bg-saffron-50 flex items-center justify-center shrink-0">
                    {pillar.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-warm-900 mb-2">{pillar.title}</h3>
                    <p className="text-sm text-text-muted leading-relaxed">{pillar.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          5. SHOP INFO STRIP
          ============================================================ */}
      <section
        style={{
          backgroundColor: 'var(--color-warm-dark)',
          paddingBlock: '3rem',
        }}
      >
        <div className="container-main">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '2.5rem',
              alignItems: 'start',
            }}
          >
            {/* Address */}
            <div
              style={{
                display: 'flex',
                gap: '1rem',
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'hsl(20 30% 15%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <MapPin size={20} style={{ color: 'var(--color-saffron-400)' }} />
              </div>
              <div>
                <div
                  style={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--color-saffron-400)',
                    marginBottom: '0.375rem',
                  }}
                >
                  Find Us
                </div>
                <div
                  style={{
                    color: 'hsl(36 20% 80%)',
                    fontSize: '0.9375rem',
                    lineHeight: 1.55,
                  }}
                >
                  {address}
                </div>
                {businessSettings.google_maps_url && (
                  <a
                    href={businessSettings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '0.8125rem',
                      color: 'var(--color-saffron-400)',
                      marginTop: '0.25rem',
                      display: 'inline-block',
                    }}
                  >
                    View on Maps →
                  </a>
                )}
              </div>
            </div>

            {/* Hours */}
            <div
              style={{
                display: 'flex',
                gap: '1rem',
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'hsl(20 30% 15%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Clock size={20} style={{ color: 'var(--color-saffron-400)' }} />
              </div>
              <div>
                <div
                  style={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--color-saffron-400)',
                    marginBottom: '0.375rem',
                  }}
                >
                  Shop Hours
                </div>
                <div
                  style={{
                    color: 'hsl(36 20% 80%)',
                    fontSize: '0.9375rem',
                    lineHeight: 1.55,
                  }}
                >
                  {hoursDisplay}
                </div>
                <div
                  style={{
                    fontSize: '0.8125rem',
                    color: 'hsl(20 20% 45%)',
                    marginTop: '0.25rem',
                  }}
                >
                  Sunday closed
                </div>
              </div>
            </div>

            {/* Contact */}
            <div
              style={{
                display: 'flex',
                gap: '1rem',
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'hsl(20 30% 15%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Phone size={20} style={{ color: 'var(--color-saffron-400)' }} />
              </div>
              <div>
                <div
                  style={{
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--color-saffron-400)',
                    marginBottom: '0.375rem',
                  }}
                >
                  Contact
                </div>
                {contact ? (
                  <a
                    href={`tel:${contact}`}
                    style={{
                      color: 'hsl(36 20% 80%)',
                      fontSize: '0.9375rem',
                    }}
                  >
                    {contact}
                  </a>
                ) : (
                  <div
                    style={{
                      color: 'hsl(20 20% 45%)',
                      fontSize: '0.875rem',
                      fontStyle: 'italic',
                    }}
                  >
                    Contact not yet configured
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          6. ORDER CTA BANNER
          ============================================================ */}
      <section
        style={{
          background: `linear-gradient(135deg, var(--color-saffron-500) 0%, var(--color-saffron-600) 50%, var(--color-saffron-700) 100%)`,
          paddingBlock: '3rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative circles */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '-30%',
            right: '-5%',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            backgroundColor: 'hsl(0 0% 100% / 0.06)',
          }}
        />
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: '-20%',
            left: '10%',
            width: '250px',
            height: '250px',
            borderRadius: '50%',
            backgroundColor: 'hsl(0 0% 100% / 0.04)',
          }}
        />

        <div
          className="container-narrow"
          style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}
        >
          {/* Stars */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '0.25rem',
              marginBottom: '1.25rem',
            }}
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <Star
                key={i}
                size={20}
                style={{ color: 'hsl(0 0% 100% / 0.9)', fill: 'currentColor' }}
              />
            ))}
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2rem, 5vw, 3.5rem)',
              color: 'white',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              marginBottom: '1rem',
            }}
          >
            Ready to Order?
          </h2>
          <p
            style={{
              fontSize: 'clamp(1rem, 1.5vw, 1.125rem)',
              color: 'hsl(0 0% 100% / 0.85)',
              lineHeight: 1.7,
              maxWidth: '50ch',
              marginInline: 'auto',
              marginBottom: '2.5rem',
            }}
          >
            Browse our full menu, add your favourites to the cart, and place a pickup
            order in minutes. We&apos;ll have it fresh and ready for you.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center' }}>
            <Link
              href="/menu"
              className="btn btn-lg"
              style={{
                backgroundColor: 'white',
                color: 'var(--color-saffron-600)',
                fontWeight: 700,
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              Order Online
              <ChevronRight size={18} />
            </Link>
            <Link
              href="/about"
              className="btn btn-lg"
              style={{
                backgroundColor: 'transparent',
                color: 'white',
                border: '2px solid hsl(0 0% 100% / 0.5)',
              }}
            >
              Learn Our Story
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
