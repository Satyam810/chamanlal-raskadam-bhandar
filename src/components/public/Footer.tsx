'use client'

import Link from 'next/link'
import { MapPin, Phone, MessageCircle, ChevronRight } from 'lucide-react'
import type { BusinessSettings } from '@/types'
import { getWhatsAppUrl } from '@/lib/utils'

// ── Types ─────────────────────────────────────────────────────────────────────
interface FooterProps {
  businessSettings: BusinessSettings | null
}

// ── Quick links data ──────────────────────────────────────────────────────────
const QUICK_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Menu', href: '/menu' },
  { label: 'Cart', href: '/cart' },
  { label: 'About', href: '/about' },
]

// ── Social icon helper ────────────────────────────────────────────────────────
interface SocialLinkProps {
  href: string | null
  label: string
  children: React.ReactNode
}

function SocialLink({ href, label, children }: SocialLinkProps) {
  if (!href) {
    return (
      <span
        aria-label={`${label} — not configured`}
        title={`${label} — not set up yet`}
        className="flex items-center justify-center"
        style={{
          width: '42px',
          height: '42px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          color: 'hsl(20 15% 48%)',
          cursor: 'not-allowed',
        }}
      >
        {children}
      </span>
    )
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex items-center justify-center transition-all group"
      style={{
        width: '42px',
        height: '42px',
        borderRadius: 'var(--radius-full)',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        color: 'hsl(36 30% 85%)',
      }}
      onMouseEnter={(e) => {
        ;(e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'var(--color-brand)'
        ;(e.currentTarget as HTMLAnchorElement).style.color = 'white'
        ;(e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-3px)'
      }}
      onMouseLeave={(e) => {
        ;(e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
        ;(e.currentTarget as HTMLAnchorElement).style.color = 'hsl(36 30% 85%)'
        ;(e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0)'
      }}
    >
      {children}
    </a>
  )
}

// ── Ornamental divider ────────────────────────────────────────────────────────
function OrnamentalDivider() {
  return (
    <div
      className="flex items-center gap-3 my-8"
      aria-hidden="true"
    >
      <div
        className="flex-1"
        style={{
          height: '1px',
          background: 'linear-gradient(90deg, transparent, hsl(20 25% 28%))',
        }}
      />
      {/* Decorative diamond motif */}
      <span
        style={{
          color: 'var(--color-brand)',
          fontSize: '0.9rem',
          lineHeight: 1,
          userSelect: 'none',
        }}
      >
        ◆
      </span>
      <span
        style={{
          color: 'hsl(20 25% 35%)',
          fontSize: '0.65rem',
          lineHeight: 1,
          userSelect: 'none',
        }}
      >
        ◆
      </span>
      <span
        style={{
          color: 'var(--color-brand)',
          fontSize: '0.9rem',
          lineHeight: 1,
          userSelect: 'none',
        }}
      >
        ◆
      </span>
      <div
        className="flex-1"
        style={{
          height: '1px',
          background: 'linear-gradient(90deg, hsl(20 25% 28%), transparent)',
        }}
      />
    </div>
  )
}

// ── Brand column ──────────────────────────────────────────────────────────────
function BrandColumn({ settings }: { settings: BusinessSettings | null }) {
  const tagline = settings?.tagline ?? 'Crafted with love, tradition & the finest ingredients.'

  return (
    <div className="flex flex-col gap-5">
      {/* Logo */}
      <Link href="/" aria-label="Chamanlal Raskadam Bhandar — Home" className="inline-flex flex-col items-start w-fit">
        <div className="flex flex-col items-center">
          <span
            className="font-display text-2xl tracking-tight leading-none"
            style={{
              fontFamily: 'var(--font-display)',
              color: 'hsl(36 45% 90%)',
            }}
          >
            Chamanlal
          </span>
          <span
            className="text-xs font-semibold uppercase mt-1"
            style={{
              color: 'var(--color-brand)',
              letterSpacing: '0.12em',
            }}
          >
            Raskadam Bhandar
          </span>
        </div>
      </Link>

      {/* Tagline */}
      <p
        className="text-[0.9375rem] leading-relaxed max-w-xs"
        style={{ color: 'hsl(36 20% 80%)' }}
      >
        {tagline}
      </p>

      {/* Description */}
      <p
        className="text-[0.9375rem] leading-relaxed max-w-xs"
        style={{ color: 'hsl(36 15% 70%)' }}
      >
        A beloved sweet shop with over 60 years of heritage, serving handcrafted mithai and traditional
        Indian confections made from authentic family recipes.
      </p>

      {/* Social icons */}
      <div className="flex items-center gap-3 pt-2">
        <SocialLink href={settings?.instagram_url ?? null} label="Instagram">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
          </svg>
        </SocialLink>
        <SocialLink href={settings?.facebook_url ?? null} label="Facebook">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
        </SocialLink>
        {settings?.whatsapp && (
          <SocialLink
            href={getWhatsAppUrl(settings.whatsapp, `Hello! I'd like to know more about ${settings.shop_name}.`)}
            label="WhatsApp"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.878-.788-1.472-1.761-1.645-2.059-.173-.298-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
            </svg>
          </SocialLink>
        )}
        {!settings?.whatsapp && (
          <SocialLink href={null} label="WhatsApp">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.878-.788-1.472-1.761-1.645-2.059-.173-.298-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
            </svg>
          </SocialLink>
        )}
      </div>
    </div>
  )
}

// ── Quick links column ────────────────────────────────────────────────────────
function QuickLinksColumn() {
  return (
    <div className="flex flex-col gap-4">
      <h3
        className="text-xs font-semibold uppercase tracking-widest"
        style={{ color: 'hsl(36 30% 72%)', letterSpacing: '0.12em' }}
      >
        Quick Links
      </h3>
      <ul className="flex flex-col gap-3" role="list">
        {QUICK_LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group flex items-center gap-2 text-[0.9375rem] transition-colors"
              style={{ color: 'hsl(36 15% 70%)' }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLAnchorElement).style.color = 'white'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLAnchorElement).style.color = 'hsl(36 15% 70%)'
              }}
            >
              <ChevronRight
                size={16}
                strokeWidth={2}
                className="shrink-0 -ml-0.5 transition-transform group-hover:translate-x-1"
                style={{ color: 'var(--color-brand)', opacity: 0.9 }}
              />
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ── Contact column ────────────────────────────────────────────────────────────
function ContactColumn({ settings }: { settings: BusinessSettings | null }) {
  const address = settings?.address ?? null
  const phone = settings?.mobile ?? null
  const whatsapp = settings?.whatsapp ?? null
  const mapsUrl = settings?.google_maps_url ?? null

  return (
    <div className="flex flex-col gap-4">
      <h3
        className="text-xs font-semibold uppercase tracking-widest"
        style={{ color: 'hsl(36 30% 72%)', letterSpacing: '0.12em' }}
      >
        Contact Us
      </h3>

      <ul className="flex flex-col gap-5" role="list">
        {/* Address */}
        <li className="flex items-start gap-3">
          <MapPin
            size={18}
            strokeWidth={1.75}
            className="shrink-0 mt-0.5"
            style={{ color: 'var(--color-brand)' }}
            aria-hidden="true"
          />
          {address ? (
            mapsUrl ? (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-1 transition-colors"
                style={{ color: 'hsl(36 15% 70%)' }}
                onMouseEnter={(e) => {
                  ;(e.currentTarget as HTMLAnchorElement).style.color = 'white'
                }}
                onMouseLeave={(e) => {
                  ;(e.currentTarget as HTMLAnchorElement).style.color = 'hsl(36 15% 70%)'
                }}
              >
                <span className="text-[0.9375rem] leading-snug">{address}</span>
                <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1" style={{ color: 'var(--color-brand)' }}>
                  Open in Google Maps <ChevronRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            ) : (
              <span className="text-[0.9375rem] leading-snug" style={{ color: 'hsl(36 15% 70%)' }}>
                {address}
              </span>
            )
          ) : (
            <span
              className="text-[0.9375rem] italic"
              style={{ color: 'hsl(36 10% 45%)' }}
              title="Address not configured yet"
            >
              Address to be updated
            </span>
          )}
        </li>

        {/* Phone */}
        <li className="flex items-center gap-3">
          <Phone
            size={18}
            strokeWidth={1.75}
            className="shrink-0"
            style={{ color: 'var(--color-brand)' }}
            aria-hidden="true"
          />
          {phone ? (
            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              className="text-[0.9375rem] transition-colors"
              style={{ color: 'hsl(36 15% 70%)' }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLAnchorElement).style.color = 'white'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLAnchorElement).style.color = 'hsl(36 15% 70%)'
              }}
            >
              {phone}
            </a>
          ) : (
            <span
              className="text-[0.9375rem] italic"
              style={{ color: 'hsl(36 10% 45%)' }}
              title="Phone number not configured yet"
            >
              Phone number to be updated
            </span>
          )}
        </li>

        {/* WhatsApp text link */}
        <li className="flex items-center gap-3">
          <MessageCircle
            size={18}
            strokeWidth={1.75}
            className="shrink-0"
            style={{ color: 'var(--color-brand)' }}
            aria-hidden="true"
          />
          {whatsapp ? (
            <a
              href={getWhatsAppUrl(whatsapp, 'Hello! I\'d like to place an order.')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[0.9375rem] transition-colors"
              style={{ color: 'hsl(36 15% 70%)' }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLAnchorElement).style.color = 'white'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLAnchorElement).style.color = 'hsl(36 15% 70%)'
              }}
            >
              WhatsApp us
            </a>
          ) : (
            <span
              className="text-[0.9375rem] italic"
              style={{ color: 'hsl(36 10% 45%)' }}
              title="WhatsApp not configured yet"
            >
              WhatsApp to be updated
            </span>
          )}
        </li>
      </ul>
    </div>
  )
}

// ── Footer Component ──────────────────────────────────────────────────────────
export default function Footer({ businessSettings }: FooterProps) {
  const currentYear = new Date().getFullYear()

  return (
    <footer
      role="contentinfo"
      style={{ backgroundColor: 'var(--color-warm-dark)' }}
    >
      <div className="container-main">
        {/* Top spacing */}
        <div style={{ paddingTop: 'clamp(2.5rem, 5vw, 3rem)' }}>

          {/* Three-column grid */}
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8 lg:gap-16">
            <BrandColumn settings={businessSettings} />
            <QuickLinksColumn />
            <ContactColumn settings={businessSettings} />
          </div>

          {/* Ornamental divider */}
          <OrnamentalDivider />

          {/* Bottom bar */}
          <div
            className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-6 text-xs"
            style={{ color: 'hsl(20 12% 42%)' }}
          >
            <p>
              &copy; {currentYear}{' '}
              <span style={{ color: 'hsl(36 25% 55%)' }}>
                {businessSettings?.shop_name ?? 'Chamanlal Raskadam Bhandar'}
              </span>
              . All rights reserved.
            </p>
            <p style={{ color: 'hsl(20 10% 38%)' }}>
              <span style={{ color: 'hsl(36 20% 48%)' }}>60+ Years</span> of Heritage
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
