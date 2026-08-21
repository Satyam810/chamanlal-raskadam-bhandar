'use client'

import React from 'react'
import Link from 'next/link'
import {
  MapPin,
  Phone,
  MessageCircle,
  ChevronRight,
  Clock,
  ShieldCheck,
  Sparkles,
  Heart,
} from 'lucide-react'
import type { BusinessSettings } from '@/types'
import { getWhatsAppUrl } from '@/lib/utils'

interface FooterProps {
  businessSettings: BusinessSettings | null
}

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Sweets Menu', href: '/menu' },
  { label: 'Our Heritage Story', href: '/about' },
  { label: 'Contact & Location', href: '/contact' },
  { label: 'My Account', href: '/account' },
]

const FEATURED_SWEETS = [
  { label: 'Signature Raskadam', href: '/product/raskadam' },
  { label: 'Besan Ladoo', href: '/product/besan-ladoo' },
  { label: 'Kaju Barfi', href: '/product/kaju-barfi' },
  { label: 'Gulab Jamun', href: '/product/gulab-jamun' },
  { label: 'Fresh Jalebi', href: '/product/fresh-jalebi' },
]

export default function Footer({ businessSettings }: FooterProps) {
  const currentYear = new Date().getFullYear()
  const address =
    businessSettings?.address ||
    'Dalsingsarai - Samastipur Rd, 32 No. Ghumti, Dalsingsarai, Bihar - 848114'
  const phone = businessSettings?.mobile || '7947135880'
  const whatsapp = businessSettings?.whatsapp || '7947135880'
  const mapsUrl =
    businessSettings?.google_maps_url ||
    'https://share.google/7WP6dyHjFCh6PRlzj'
  const shopName = businessSettings?.shop_name || 'Chamanlal Raskadam Bhandar'

  const whatsappLink = getWhatsAppUrl(
    whatsapp,
    `Hello! I would like to inquire about sweets from ${shopName}.`
  )

  const socialLinks = [
    {
      label: 'WhatsApp Chat',
      href: whatsappLink,
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.878-.788-1.472-1.761-1.645-2.059-.173-.298-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
        </svg>
      ),
    },
    {
      label: 'Instagram',
      href: businessSettings?.instagram_url || 'https://instagram.com',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
        </svg>
      ),
    },
    {
      label: 'Facebook',
      href: businessSettings?.facebook_url || 'https://facebook.com',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
    {
      label: 'Google Maps Location',
      href: mapsUrl,
      icon: <MapPin size={16} />,
    },
    {
      label: 'Direct Phone Call',
      href: `tel:${phone.replace(/\D/g, '')}`,
      icon: <Phone size={16} />,
    },
  ]

  return (
    <footer
      role="contentinfo"
      className="bg-[#120B06] text-cream-100 border-t border-amber-950/60 relative overflow-hidden"
    >
      {/* Subtle Background Glow */}
      <div
        className="absolute top-0 left-1/4 w-96 h-48 bg-brand/5 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="container-main pt-8 sm:pt-12 pb-5 sm:pb-7">
        {/* ── Responsive Grid Layout (Mobile: compact 2-col links, Tablet: balanced 2x2, Desktop: 4-col) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
          {/* ── Column 1: Brand & Heritage (lg: 4 cols) ── */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              href="/"
              aria-label={`${shopName} — Home`}
              className="inline-flex flex-col items-start group"
            >
              <span className="font-display text-2xl sm:text-3xl text-cream-50 font-bold tracking-tight leading-none group-hover:text-brand transition-colors">
                Chamanlal
              </span>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="h-px w-3 bg-brand/80" />
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-brand leading-none whitespace-nowrap">
                  RASKADAM BHANDAR
                </span>
                <span className="h-px w-3 bg-brand/80" />
              </div>
              <span className="text-[9px] font-semibold tracking-widest text-warm-400 uppercase mt-1 leading-none">
                SINCE 1960 • DALSINGSARAI
              </span>
            </Link>

            <p className="text-xs sm:text-sm text-cream-200/90 leading-relaxed max-w-sm">
              Crafting authentic Bihari sweets and our legendary signature Raskadam fresh every morning with pure ingredients and 60+ years of heritage.
            </p>

            {/* Social & Contact Channels */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400/80 block">
                Connect With Us
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {socialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={item.label}
                    title={item.label}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/[0.06] hover:bg-brand text-amber-200/90 hover:text-white flex items-center justify-center transition-all duration-200 border border-white/10 hover:border-brand shadow-xs hover:scale-105 active:scale-95"
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* ── Column 2 & 3: Compact 2-Col Navigation Grid (Mobile: 2 cols side-by-side, Tablet: 2 cols side-by-side, Desktop: 5 cols) ── */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-6 sm:gap-8">
            {/* Quick Links */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Quick Links
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-cream-200" role="list">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="hover:text-white flex items-center gap-1.5 transition-colors py-0.5 group"
                    >
                      <ChevronRight
                        size={13}
                        className="text-brand/80 shrink-0 group-hover:translate-x-1 group-hover:text-brand transition-all"
                      />
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Our Specialties */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Specialties
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-cream-200" role="list">
                {FEATURED_SWEETS.map((sweet) => (
                  <li key={sweet.href}>
                    <Link
                      href={sweet.href}
                      className="hover:text-white flex items-center gap-1.5 transition-colors py-0.5 group"
                    >
                      <ChevronRight
                        size={13}
                        className="text-brand/80 shrink-0 group-hover:translate-x-1 group-hover:text-brand transition-all"
                      />
                      <span>{sweet.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ── Column 4: Store & Ordering Card (lg: 3 cols) ── */}
          <div className="lg:col-span-3 p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3.5 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Store &amp; Inquiries
            </h3>
            <div className="space-y-2.5 text-xs sm:text-sm text-cream-200">
              {/* Address */}
              <div className="flex items-start gap-2.5">
                <MapPin size={15} className="text-brand shrink-0 mt-0.5" />
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors leading-snug group"
                >
                  <span>{address}</span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] text-amber-300 group-hover:underline ml-1">
                    [Maps ↗]
                  </span>
                </a>
              </div>

              {/* Hours */}
              <div className="flex items-center gap-2.5">
                <Clock size={15} className="text-brand shrink-0" />
                <span>Mon – Sun: 10:00 AM – 8:00 PM</span>
              </div>

              {/* Phone Line */}
              <div className="flex items-center gap-2.5">
                <Phone size={15} className="text-brand shrink-0" />
                <a
                  href={`tel:${phone.replace(/\D/g, '')}`}
                  className="hover:text-amber-300 text-cream-100 font-semibold transition-colors"
                >
                  +91 {phone}
                </a>
              </div>

              {/* Theme-Consistent WhatsApp Order Button */}
              <div className="pt-1">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-amber-200 hover:text-white transition-all text-xs font-semibold shadow-xs group"
                >
                  <MessageCircle size={14} className="text-amber-300 group-hover:scale-110 transition-transform" />
                  <span>Order via WhatsApp</span>
                  <ChevronRight size={13} className="text-amber-300 group-hover:translate-x-0.5 transition-transform" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ── Quality Trust Bar (Balanced 4-Item Grid) ── */}
        <div className="my-6 sm:my-8 pt-5 sm:pt-6 border-t border-white/[0.07] grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4 text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-cream-200/90 font-medium py-1">
            <Sparkles size={14} className="text-amber-400 shrink-0" />
            <span>Handmade Fresh Daily</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs text-cream-200/90 font-medium py-1">
            <ShieldCheck size={14} className="text-amber-400 shrink-0" />
            <span>100% Pure Vegetarian</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs text-cream-200/90 font-medium py-1">
            <Heart size={14} className="text-amber-400 shrink-0" />
            <span>Traditional Heritage</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs text-cream-200/90 font-medium py-1">
            <MapPin size={14} className="text-amber-400 shrink-0" />
            <span>Dalsingsarai, Bihar</span>
          </div>
        </div>

        {/* ── Bottom Bar: Copyright & Discreet Developer Credit ── */}
        <div className="pt-3.5 sm:pt-4 border-t border-white/[0.05] flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-cream-200/80 text-center sm:text-left">
          <p>
            &copy; {currentYear}{' '}
            <span className="text-cream-50 font-semibold">{shopName}</span>
            . All rights reserved.
          </p>

          <div className="flex items-center text-xs text-cream-200/90">
            <span>Designed &amp; Developed with care by</span>
            <a
              href="https://satyam-portfoli.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-brand transition-colors duration-200 ml-1.5"
            >
              <span>Satyam</span>
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-brand text-xs font-bold">
                ↗
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
