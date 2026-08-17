'use client'

import { motion, useReducedMotion, type Variants } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, Sparkles, Check, Heart, ShieldCheck } from 'lucide-react'

const FEATURES = [
  'Handcrafted Early Morning',
  'Pure Desi Khoya',
  'No Artificial Preservatives',
  'Generational Recipe',
]

export default function HomeSpotlightSection() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <section className="section-padding bg-saffron-50/70 relative overflow-hidden border-y border-amber-100/60">
      <div className="container-main">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          {/* Left: Image Card with Luxury Frame */}
          <motion.div
            className="relative order-last lg:order-first flex justify-center"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <div className="relative w-full aspect-square max-w-[460px] rounded-3xl overflow-hidden shadow-xl border-4 border-white ring-1 ring-amber-200/80 bg-amber-100 group">
              <Image
                src="/images/sweets/raskadam.jpg"
                alt="Raskadam close-up — handcrafted daily at Chamanlal Raskadam Bhandar"
                fill
                sizes="(max-width: 1024px) 90vw, 460px"
                className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {/* Gradient Vignette */}
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />

              {/* Live Availability Badge */}
              <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-amber-100 shadow-md flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-warm-900">Available Daily</span>
              </div>
            </div>
          </motion.div>

          {/* Right: Story & Details */}
          <motion.div
            className="space-y-5"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-saffron-100/90 border border-saffron-200 text-brand text-xs font-bold uppercase tracking-wider">
              <Sparkles size={13} className="text-brand" />
              <span>Our Signature Sweet</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-warm-900 leading-tight">
              The Legendary <span className="text-brand">Raskadam</span>
            </h2>

            <p className="text-warm-700 text-base sm:text-lg leading-relaxed">
              Made fresh every morning, our iconic Raskadam is the crown jewel of Chamanlal Raskadam Bhandar. Crafted from the finest reduced milk khoya and a juicy soft chhena core, each sweet is hand-shaped in small daily batches.
            </p>

            <p className="text-warm-600 text-sm sm:text-base leading-relaxed">
              No preservatives, no chemical enhancers. Just authentic, time-honoured craftsmanship that has made this sweet a beloved tradition across Bihar since 1960.
            </p>

            {/* Feature Pills */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              {FEATURES.map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/90 border border-amber-100/80 shadow-2xs text-xs font-semibold text-warm-800"
                >
                  <Check size={14} className="text-brand shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            {/* CTA button */}
            <div className="pt-3">
              <Link
                href="/menu?category=raskadam"
                className="btn btn-primary btn-lg rounded-xl shadow-brand text-sm sm:text-base font-bold inline-flex items-center gap-2"
              >
                <span>Explore Raskadam & Menu</span>
                <ChevronRight size={17} />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
