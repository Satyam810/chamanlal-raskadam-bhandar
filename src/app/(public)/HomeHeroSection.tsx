'use client'

import { motion, useReducedMotion, type Variants } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, Sparkles, ShieldCheck, Heart, Award } from 'lucide-react'

export default function HomeHeroSection() {
  const shouldReduceMotion = useReducedMotion()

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
      transition: { duration: 0.7, ease: 'easeOut' },
    },
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream-100/70 via-cream-50 to-cream-50/80 pt-16 sm:pt-20 lg:pt-28 pb-14 sm:pb-20">
      {/* Ambient background glows */}
      <div
        className="absolute top-10 left-1/4 w-96 h-96 bg-saffron-100/40 rounded-full blur-3xl pointer-events-none -z-10"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 right-10 w-80 h-80 bg-amber-100/50 rounded-full blur-3xl pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="container-main relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left — Typography & Brand */}
          <motion.div
            className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left items-center lg:items-start"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Heritage Eyebrow Badge */}
            <motion.div variants={itemVariants} className="mb-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-saffron-100/90 border border-saffron-200 text-brand text-xs font-bold uppercase tracking-widest shadow-2xs">
                <Sparkles size={13} className="text-brand" />
                <span>SINCE 1960 · DALSINGSARAI, BIHAR</span>
              </div>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              variants={itemVariants}
              className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-[1.08] text-warm-900 tracking-tight mb-3"
            >
              The Taste of{' '}
              <span className="relative inline-block text-brand">
                Dalsingsarai
                <svg
                  className="absolute -bottom-2 left-0 w-full text-brand/30 h-3 overflow-visible pointer-events-none"
                  viewBox="0 0 200 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M3 9C50 3 150 3 197 9"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h1>

            {/* Sub-headline */}
            <motion.p
              variants={itemVariants}
              className="font-display text-lg sm:text-xl lg:text-2xl text-saffron-700 font-semibold mb-4"
            >
              Chamanlal Raskadam Bhandar
            </motion.p>

            {/* Body text */}
            <motion.p
              variants={itemVariants}
              className="text-warm-700 text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl mb-8"
            >
              For over 60 years, we have handcrafted traditional Indian sweets with the same uncompromised recipes passed down through generations. Every batch made fresh daily.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 w-full sm:w-auto mb-10"
            >
              <Link
                href="/menu"
                className="btn btn-primary btn-lg shadow-brand w-full sm:w-auto min-h-[48px] text-sm sm:text-base font-bold rounded-xl"
              >
                Explore Sweets Menu
              </Link>
              <Link
                href="#our-story"
                className="btn btn-ghost btn-lg w-full sm:w-auto text-warm-700 hover:text-brand font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-1.5"
              >
                <span>Our Heritage Story</span>
                <ChevronRight size={16} />
              </Link>
            </motion.div>

            {/* Trust Badges */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-3 gap-3 sm:gap-6 pt-6 border-t border-amber-100/90 w-full max-w-lg"
            >
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
                <span className="font-display text-lg sm:text-xl font-bold text-brand">
                  60+
                </span>
                <span className="text-[11px] text-warm-600 font-medium">Years Heritage</span>
              </div>
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
                <span className="font-display text-lg sm:text-xl font-bold text-brand">
                  100%
                </span>
                <span className="text-[11px] text-warm-600 font-medium">Fresh Daily</span>
              </div>
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
                <span className="font-display text-lg sm:text-xl font-bold text-brand">
                  Lakhs
                </span>
                <span className="text-[11px] text-warm-600 font-medium">Happy Families</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right — Hero Image Showcase */}
          <motion.div
            className="lg:col-span-5 relative w-full flex justify-center"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
          >
            <div className="relative w-full aspect-[4/5] max-w-[440px] rounded-3xl overflow-hidden shadow-xl border-4 border-white ring-1 ring-amber-100/80 bg-amber-50 group">
              <Image
                src="/images/sweets/raskadam.jpg"
                alt="Raskadam — Signature sweet of Chamanlal Raskadam Bhandar"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 440px"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {/* Gradient Vignette */}
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />

              {/* Floating Fresh Batch Badge */}
              <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-amber-100 shadow-md flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-warm-900">Fresh Daily Batch</span>
              </div>

              {/* Bottom Caption Pill */}
              <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 text-white">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Signature Delicacy
                </div>
                <div className="font-display text-sm sm:text-base font-bold">
                  Traditional Handcrafted Raskadam
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
