'use client'

import Link from 'next/link'
import {
  MapPin,
  Phone,
  MessageCircle,
  ChevronRight,
  Clock,
} from 'lucide-react'
import type { BusinessSettings } from '@/types'
import { getWhatsAppUrl } from '@/lib/utils'

interface FooterProps {
  businessSettings: BusinessSettings | null
}

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Sweets Menu', href: '/menu' },
  { label: 'Our Story', href: '/about' },
  { label: 'My Account', href: '/account' },
]

function SocialLink({
  href,
  label,
  children,
}: {
  href: string | null
  label: string
  children: React.ReactNode
}) {
  if (!href) return null

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/5 hover:bg-brand text-cream-200 hover:text-white flex items-center justify-center transition-all duration-200 border border-white/10 hover:border-brand shadow-xs"
    >
      {children}
    </a>
  )
}

function AnimatedDivider() {
  return (
    <div className="my-6 sm:my-8" aria-hidden="true">
      <div className="footer-shimmer-divider" />
    </div>
  )
}

export default function Footer({ businessSettings }: FooterProps) {
  const currentYear = new Date().getFullYear()
  const address =
    businessSettings?.address || 'Dalsingsarai-Samastipur Road, Dalsingsarai, Bihar'
  const phone = businessSettings?.mobile || null
  const whatsapp = businessSettings?.whatsapp || null
  const mapsUrl = businessSettings?.google_maps_url || null

  return (
    <footer
      role="contentinfo"
      className="bg-[#140D07] text-cream-100 border-t border-amber-950/50 relative overflow-hidden"
    >
      <div className="container-main pt-7 sm:pt-9 pb-5 sm:pb-6">
        {/* ── 3-Column Clean Heritage Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-start">
          {/* Column 1: Brand & Heritage (5 cols on desktop) */}
          <div className="md:col-span-5 space-y-2.5 sm:space-y-3">
            <Link
              href="/"
              aria-label="Chamanlal Raskadam Bhandar — Home"
              className="inline-flex flex-col items-center text-center group"
            >
              <span className="font-display text-2xl sm:text-[26px] text-cream-50 font-bold tracking-tight leading-none group-hover:text-brand transition-colors">
                Chamanlal
              </span>
              <div className="flex items-center justify-center gap-1.5 mt-1.5 w-full">
                <span className="h-px w-2.5 sm:w-3 bg-brand/80" />
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-brand leading-none whitespace-nowrap">
                  RASKADAM BHANDAR
                </span>
                <span className="h-px w-2.5 sm:w-3 bg-brand/80" />
              </div>
              <span className="text-[9px] font-semibold tracking-widest text-warm-400 uppercase mt-1 leading-none">
                SINCE 1960
              </span>
            </Link>

            <p className="text-xs sm:text-[13px] text-cream-200 leading-relaxed max-w-sm">
              Traditional sweets, rooted in Bihar&apos;s heritage and crafted with time-honoured recipes since 1960.
            </p>

            {/* Social Channels */}
            <div className="flex items-center gap-2 pt-0.5">
              <SocialLink href={businessSettings?.instagram_url ?? null} label="Instagram">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </SocialLink>

              <SocialLink href={businessSettings?.facebook_url ?? null} label="Facebook">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </SocialLink>

              {whatsapp && (
                <SocialLink
                  href={getWhatsAppUrl(
                    whatsapp,
                    `Hello! I would like to inquire about sweets from ${businessSettings?.shop_name || 'Chamanlal Raskadam Bhandar'}.`
                  )}
                  label="WhatsApp"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.878-.788-1.472-1.761-1.645-2.059-.173-.298-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                  </svg>
                </SocialLink>
              )}
            </div>
          </div>

          {/* Column 2: Quick Links (3 cols on desktop, compact 2-col on mobile) */}
          <div className="md:col-span-3 space-y-2 sm:space-y-2.5">
            <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-brand">
              Quick Links
            </h3>
            <ul
              className="grid grid-cols-2 md:grid-cols-1 gap-1.5 sm:gap-2 text-xs sm:text-sm text-cream-200"
              role="list"
            >
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-white flex items-center gap-1.5 transition-colors py-0.5 group"
                  >
                    <ChevronRight
                      size={13}
                      className="text-brand shrink-0 group-hover:translate-x-0.5 transition-transform"
                    />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Visit & Direct Contact (4 cols on desktop) */}
          <div className="md:col-span-4 space-y-2 sm:space-y-2.5">
            <h3 className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-brand">
              Visit & Contact
            </h3>
            <div className="space-y-2 text-xs sm:text-sm text-cream-200">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-brand shrink-0 mt-0.5" />
                {mapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    <span>{address}</span>
                  </a>
                ) : (
                  <span>{address}</span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Clock size={14} className="text-brand shrink-0" />
                <span>Mon – Sun: 8:00 AM – 9:00 PM</span>
              </div>

              {phone && (
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-brand shrink-0" />
                  <a
                    href={`tel:${phone.replace(/\s+/g, '')}`}
                    className="hover:text-white transition-colors font-medium"
                  >
                    {phone}
                  </a>
                </div>
              )}

              {whatsapp && (
                <div className="flex items-center gap-2">
                  <MessageCircle size={14} className="text-[#25D366] shrink-0" />
                  <a
                    href={getWhatsAppUrl(
                      whatsapp,
                      `Hello! I'd like to order from ${businessSettings?.shop_name || 'Chamanlal Raskadam Bhandar'}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors text-emerald-400 font-medium"
                  >
                    WhatsApp Ordering →
                  </a>
                </div>
              )}

              <div className="pt-0.5">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark transition-colors"
                >
                  <span>Visit & Contact Page</span>
                  <ChevronRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ── SEO Regional Keyword Hub ── */}
        <div className="mt-8 pt-6 border-t border-white/10 text-[11px] sm:text-xs text-cream-300/80 space-y-2">
          <p className="leading-relaxed">
            <strong className="text-cream-100 font-semibold">Popular Searches:</strong>{' '}
            Chamanlal Raskadam Dalsingsarai &bull; Chamanlal Sah Raskadam Shop &bull; Famous Sweet Shop of Bihar &bull; Best Sweets in Samastipur &bull; Sweets Near Me Dalsingsarai &bull; Mithai Shop Near Me &bull; Chaman Lal Raskadam Bhandar &bull; Gulab Jamun in Dalsingsarai &bull; Motichoor Ladoo Bihar &bull; Fresh Raskadam Online Order &bull; Bihar Traditional Mithai.
          </p>
          <p className="leading-relaxed text-[10px] sm:text-[11px] text-warm-400">
            <strong className="text-cream-200 font-medium">Serving Locations:</strong>{' '}
            Dalsingsarai &bull; Samastipur &bull; Begusarai &bull; Darbhanga &bull; Muzaffarpur &bull; Patna &bull; Across Bihar.
          </p>
        </div>

        {/* Animated Luminous Divider */}
        <AnimatedDivider />

        {/* ── Bottom Bar: Copyright & Discreet Developer Credit ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs sm:text-[13px] text-cream-200 text-center sm:text-left">
          <p>
            &copy; {currentYear}{' '}
            <span className="text-white font-semibold">
              {businessSettings?.shop_name || 'Chamanlal Raskadam Bhandar'}
            </span>
            . All rights reserved.
          </p>

          <div className="flex items-center text-xs sm:text-[13px] text-cream-200">
            <span>Designed &amp; Developed by</span>
            <a
              href="https://satyam-portfoli.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center gap-1 font-semibold text-white hover:text-brand transition-colors duration-200 ml-1.5"
            >
              <span className="relative z-10 text-amber-300 group-hover:text-brand transition-colors duration-200 font-bold">
                Satyam
              </span>
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-brand text-xs font-bold">
                ↗
              </span>
              <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-brand scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-200" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
