'use client'

import React from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { Star, ChevronRight, Sparkles, Clock, MapPin, Award, ShoppingBag } from 'lucide-react'

export default function HomeCtaSection() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section className="py-7 sm:py-9 md:py-14 bg-surface relative">
      <div className="container-main">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#D97706] via-[#B45309] to-[#92400E] text-white p-6 sm:p-8 md:p-10 lg:p-12 shadow-xl ring-1 ring-white/20">
          {/* ── Ambient Radial Glows & Shimmer ── */}
          <div
            className="absolute -top-24 -right-24 w-80 sm:w-96 h-80 sm:h-96 rounded-full bg-amber-300/20 blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -left-24 w-80 sm:w-96 h-80 sm:h-96 rounded-full bg-black/30 blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-black/20 pointer-events-none"
            aria-hidden="true"
          />

          {/* Floating Subtle Sparkles */}
          {!shouldReduceMotion && (
            <>
              <motion.div
                animate={{ y: [0, -8, 0], opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-6 left-[8%] text-amber-200/60 pointer-events-none hidden md:block"
              >
                <Sparkles size={22} />
              </motion.div>
              <motion.div
                animate={{ y: [0, 10, 0], opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute bottom-8 right-[10%] text-amber-200/60 pointer-events-none hidden md:block"
              >
                <Sparkles size={24} />
              </motion.div>
            </>
          )}

          <div className="relative z-10 max-w-2xl mx-auto text-center space-y-3.5 sm:space-y-4">
            {/* Top Micro-Badge */}
            <motion.div
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/20 backdrop-blur-md border border-white/20 shadow-xs"
            >
              <div className="flex gap-0.5 text-amber-300">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={12} fill="currentColor" />
                ))}
              </div>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-100">
                Authentic Bihari Mithai Since 1960
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h2
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight drop-shadow-xs"
            >
              Ready to Taste the Tradition?
            </motion.h2>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-cream-100 text-xs sm:text-sm md:text-base leading-relaxed max-w-lg mx-auto font-normal"
            >
              Browse our handcrafted menu, choose your favourite sweets, and order for quick store pickup or delivery across Dalsingsarai.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1.5 sm:pt-2"
            >
              <Link
                href="/menu"
                className="w-full sm:w-auto group relative inline-flex items-center justify-center gap-2 h-11 sm:h-12 px-6 sm:px-7 rounded-xl bg-white text-brand hover:bg-cream-100 font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <ShoppingBag size={16} className="text-brand" />
                <span>Order Online Now</span>
                <ChevronRight
                  size={15}
                  className="text-brand transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/about"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 sm:h-12 px-6 sm:px-7 rounded-xl bg-black/25 hover:bg-black/35 text-white border border-white/30 hover:border-white/50 font-semibold text-xs sm:text-sm backdrop-blur-xs transition-all duration-200"
              >
                <span>Our 60-Year Story</span>
              </Link>
            </motion.div>

            {/* Trust Highlights */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="pt-3.5 sm:pt-5 border-t border-white/15 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-[11px] sm:text-xs text-amber-100/90 font-medium"
            >
              <div className="flex items-center gap-1.5">
                <Clock size={13} className="text-amber-300 shrink-0" />
                <span>Handmade Fresh Daily</span>
              </div>
              <span className="hidden sm:inline text-amber-300/40">•</span>
              <div className="flex items-center gap-1.5">
                <Award size={13} className="text-amber-300 shrink-0" />
                <span>Original Recipe</span>
              </div>
              <span className="hidden sm:inline text-amber-300/40">•</span>
              <div className="flex items-center gap-1.5">
                <MapPin size={13} className="text-amber-300 shrink-0" />
                <span>32 No. Ghumti, Dalsingsarai</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
