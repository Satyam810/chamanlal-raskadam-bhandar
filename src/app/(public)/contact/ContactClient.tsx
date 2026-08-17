'use client'

import { useState } from 'react'
import { motion, useReducedMotion, type Variants } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import {
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  ExternalLink,
  Store,
  Sparkles,
  Send,
  CheckCircle2,
  Calendar,
  ChevronRight,
} from 'lucide-react'
import type { BusinessSettings, BusinessHour } from '@/types'
import { getWhatsAppUrl, getDayName } from '@/lib/utils'

interface ContactClientProps {
  businessSettings: BusinessSettings
  businessHours: BusinessHour[]
}

// Format '08:00:00' to '8:00 AM'
function formatTime12h(timeStr: string | null): string {
  if (!timeStr) return ''
  const parts = timeStr.split(':')
  if (parts.length < 2) return timeStr
  let hour = parseInt(parts[0], 10)
  const minutes = parts[1]
  const ampm = hour >= 12 ? 'PM' : 'AM'
  hour = hour % 12 || 12
  return `${hour}:${minutes} ${ampm}`
}

export default function ContactClient({ businessSettings, businessHours }: ContactClientProps) {
  const shouldReduceMotion = useReducedMotion()
  const [formSubmitted, setFormSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const address = businessSettings.address || 'Dalsingsarai-Samastipur Road, Dalsingsarai, Bihar'
  const mapsUrl =
    businessSettings.google_maps_url ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      'Chamanlal Raskadam Bhandar Dalsingsarai Bihar'
    )}`
  const phone = businessSettings.mobile || null
  const whatsapp = businessSettings.whatsapp || null
  const shopStatus = businessSettings.shop_status || 'open'

  // Determine if open today
  const todayDayOfWeek = new Date().getDay()

  const [inquiryName, setInquiryName] = useState('')
  const [inquiryPhone, setInquiryPhone] = useState('')
  const [inquiryDetails, setInquiryDetails] = useState('')

  const handleInquirySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const targetPhone = whatsapp || phone || '919876543210'
    const message = `*Bulk & Special Celebration Inquiry — Chamanlal Raskadam Bhandar*\n\n` +
      `*Customer Name:* ${inquiryName.trim()}\n` +
      `*Phone Number:* ${inquiryPhone.trim()}\n` +
      `*Inquiry Details:* ${inquiryDetails.trim()}`

    const waUrl = getWhatsAppUrl(targetPhone, message)

    setTimeout(() => {
      setIsSubmitting(false)
      setFormSubmitted(true)
      if (typeof window !== 'undefined') {
        window.open(waUrl, '_blank')
      }
    }, 400)
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.12,
        delayChildren: shouldReduceMotion ? 0 : 0.05,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  }

  return (
    <div className="relative overflow-hidden pt-4 pb-16 sm:pb-24">
      {/* Background warm ambient glows */}
      <div
        className="absolute top-10 left-1/3 w-96 h-96 bg-saffron-100/30 rounded-full blur-3xl pointer-events-none -z-10"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-20 right-10 w-80 h-80 bg-amber-100/40 rounded-full blur-3xl pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="container-main max-w-6xl">
        {/* ── Top Header ── */}
        <motion.div
          className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 space-y-3"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-saffron-100/90 border border-saffron-200 text-brand text-[11px] sm:text-xs font-bold uppercase tracking-widest">
            <Store size={14} />
            <span>CHAMANLAL RASKADAM BHANDAR · SINCE 1960</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-warm-900 leading-tight">
            Connect With Our Sweet Shop
          </h1>

          <p className="text-warm-700 text-sm sm:text-base md:text-lg leading-relaxed max-w-xl mx-auto">
            Visit our traditional sweet counter on Dalsingsarai-Samastipur Road, or reach out to us directly for family celebrations, festival boxes, and bulk orders.
          </p>
        </motion.div>

        {/* ── Main 2-Column Responsive Layout ── */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Left Column: Direct Contact Channels + Store Facade (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Primary Location & Channels Card */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-2xl sm:rounded-3xl border border-amber-100/90 ring-1 ring-amber-50 p-6 sm:p-8 shadow-xs space-y-6"
            >
              <div className="flex items-center justify-between border-b border-amber-100/70 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-saffron-50 border border-saffron-200 flex items-center justify-center text-brand">
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-warm-900 leading-none">
                      Our Shop Location
                    </h2>
                    <span className="text-xs text-warm-500 font-medium mt-1 block">
                      Dalsingsarai, Samastipur District, Bihar
                    </span>
                  </div>
                </div>

                <span className="hidden sm:inline-block px-3 py-1 bg-cream-100 text-warm-700 text-xs font-semibold rounded-lg">
                  Since 1960
                </span>
              </div>

              {/* Address details */}
              <div className="space-y-3">
                <p className="text-warm-800 text-sm sm:text-base leading-relaxed font-medium">
                  {address}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shadow-brand"
                  >
                    <ExternalLink size={14} />
                    <span>Open in Google Maps</span>
                  </a>
                  <span className="text-xs text-warm-500">
                    Located on main Dalsingsarai-Samastipur Road
                  </span>
                </div>
              </div>

              {/* Direct Touchpoints (Phone & WhatsApp) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-amber-100/70">
                {/* Phone Touchpoint */}
                <div className="p-4 rounded-xl bg-cream-50/60 border border-amber-100/80 space-y-2">
                  <div className="flex items-center gap-2 text-[#25D366] font-bold text-xs uppercase tracking-wider">
                    <Phone size={16} />
                    <span>Direct Call</span>
                  </div>
                  {phone ? (
                    <div>
                      <a
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="font-display text-lg font-bold text-warm-900 hover:text-brand transition-colors block"
                      >
                        {phone}
                      </a>
                      <span className="text-[11px] text-warm-500">Available during shop hours</span>
                    </div>
                  ) : (
                    <div>
                      <span className="font-display text-lg font-bold text-warm-900 block">
                        Dalsingsarai Shop Line
                      </span>
                      <span className="text-[11px] text-warm-500">Call during regular opening hours</span>
                    </div>
                  )}
                </div>

                {/* WhatsApp Touchpoint */}
                <div className="p-4 rounded-xl bg-cream-50/60 border border-amber-100/80 space-y-2">
                  <div className="flex items-center gap-2 text-[#25D366] font-bold text-xs uppercase tracking-wider">
                    <svg
                      className="w-4 h-4 fill-[#25D366] shrink-0"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.878-.788-1.472-1.761-1.645-2.059-.173-.298-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                    </svg>
                    <span>WhatsApp Orders</span>
                  </div>
                  {whatsapp ? (
                    <div>
                      <a
                        href={getWhatsAppUrl(whatsapp, 'Hello! I would like to place an order or inquiry with Chamanlal Raskadam Bhandar.')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-display text-lg font-bold text-warm-900 hover:text-brand transition-colors block"
                      >
                        Chat with Us →
                      </a>
                      <span className="text-[11px] text-warm-500">Quick replies for sweets & inquiries</span>
                    </div>
                  ) : (
                    <div>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent('Hello Chamanlal Raskadam Bhandar!')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-display text-lg font-bold text-warm-900 hover:text-brand transition-colors block"
                      >
                        Message Support →
                      </a>
                      <span className="text-[11px] text-warm-500">Quick assistance on orders</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Quick Bulk Order & Event Inquiries Card */}
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-2xl sm:rounded-3xl border border-amber-100/90 ring-1 ring-amber-50 p-6 sm:p-8 shadow-xs space-y-5"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-saffron-50 border border-saffron-200 flex items-center justify-center text-brand">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-warm-900">
                    Bulk Orders & Special Celebrations
                  </h3>
                  <p className="text-xs text-warm-500">Weddings, corporate gifting, Chhath Puja & festivals</p>
                </div>
              </div>

              {formSubmitted ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center space-y-3">
                  <CheckCircle2 size={32} className="text-emerald-600 mx-auto" />
                  <h4 className="font-bold text-base">Inquiry Prepared for WhatsApp!</h4>
                  <p className="text-xs text-emerald-700 max-w-sm mx-auto leading-relaxed">
                    Thank you, <strong>{inquiryName || 'Customer'}</strong>! WhatsApp has been opened to connect directly with Chamanlal Raskadam Bhandar.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setFormSubmitted(false)}
                      className="btn btn-sm bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-100 rounded-xl text-xs font-semibold"
                    >
                      Send Another Inquiry
                    </button>
                    {phone && (
                      <a
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="btn btn-sm bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Phone size={13} />
                        <span>Direct Call Store</span>
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="form-label text-xs">Your Name</label>
                      <input
                        type="text"
                        required
                        value={inquiryName}
                        onChange={(e) => setInquiryName(e.target.value)}
                        placeholder="e.g. Ramesh Kumar"
                        className="form-input text-xs py-2 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="form-label text-xs">Phone Number</label>
                      <input
                        type="tel"
                        required
                        value={inquiryPhone}
                        onChange={(e) => setInquiryPhone(e.target.value)}
                        placeholder="e.g. 9876543210"
                        className="form-input text-xs py-2 rounded-xl"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label text-xs">Inquiry Details or Sweets Required</label>
                    <textarea
                      rows={3}
                      required
                      value={inquiryDetails}
                      onChange={(e) => setInquiryDetails(e.target.value)}
                      placeholder="Tell us about your celebration date, sweets preference (e.g. Raskadam, Barfi, Ladoo), or order quantity..."
                      className="form-input text-xs py-2 rounded-xl resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary btn-sm h-10 px-6 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shadow-brand"
                  >
                    <Send size={13} />
                    <span>{isSubmitting ? 'Connecting...' : 'Send Inquiry to Shop'}</span>
                  </button>
                </form>
              )}
            </motion.div>
          </div>

          {/* Right Column: Opening Hours + Store Status (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <motion.div
              variants={itemVariants}
              className="bg-white rounded-2xl sm:rounded-3xl border border-amber-100/90 ring-1 ring-amber-50 p-6 sm:p-8 shadow-xs space-y-6"
            >
              {/* Header with Live Status indicator */}
              <div className="flex items-center justify-between border-b border-amber-100/70 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-saffron-50 border border-saffron-200 flex items-center justify-center text-brand">
                    <Clock size={22} />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-warm-900 leading-none">
                      Opening Hours
                    </h2>
                    <span className="text-xs text-warm-500 font-medium mt-1 block">
                      Dalsingsarai Sweet Counter
                    </span>
                  </div>
                </div>

                {/* Shop Status Badge */}
                <span
                  className={`badge text-[11px] font-bold ${
                    shopStatus === 'open'
                      ? 'shop-open'
                      : shopStatus === 'temporarily_closed'
                      ? 'shop-temporarily-closed'
                      : 'shop-closed'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-current shrink-0" />
                  {shopStatus === 'open' ? 'OPEN TODAY' : 'CLOSED'}
                </span>
              </div>

              {/* 7-Day Schedule with Clean Time Formatting */}
              <ul className="divide-y divide-amber-100/60 text-xs sm:text-sm" role="list">
                {businessHours.map((hour) => {
                  const isToday = todayDayOfWeek === hour.day_of_week
                  const formattedOpen = formatTime12h(hour.open_time)
                  const formattedClose = formatTime12h(hour.close_time)

                  return (
                    <li
                      key={hour.id}
                      className={`flex justify-between items-center py-3 transition-colors ${
                        isToday ? 'bg-saffron-50/80 px-3 -mx-3 rounded-xl font-bold text-warm-900' : 'text-warm-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{getDayName(hour.day_of_week)}</span>
                        {isToday && (
                          <span className="px-1.5 py-0.5 bg-brand text-white text-[9px] font-bold uppercase rounded tracking-wider">
                            Today
                          </span>
                        )}
                      </div>

                      <span className={isToday ? 'text-brand font-bold' : 'text-warm-600'}>
                        {hour.is_open && hour.open_time && hour.close_time
                          ? `${formattedOpen} – ${formattedClose}`
                          : 'Closed'}
                      </span>
                    </li>
                  )
                })}
              </ul>

              {/* Special Closure / Festive Notice if active */}
              {shopStatus !== 'open' && (
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs leading-relaxed text-amber-950">
                  <span className="font-bold block mb-0.5">Store Update:</span>
                  <span>{businessSettings.closure_message || 'Our shop is currently paused for online orders. Visit us in-store.'}</span>
                </div>
              )}

              {/* Shop Assurance Note */}
              <div className="p-4 rounded-xl bg-cream-50 border border-amber-100/80 flex items-start gap-3 text-xs text-warm-700">
                <CheckCircle2 size={16} className="text-brand shrink-0 mt-0.5" />
                <p>
                  Sweets are freshly made in the morning. For specific large quantities, ordering in advance is recommended.
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
