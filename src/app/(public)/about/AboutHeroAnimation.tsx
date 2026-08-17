'use client'

import { motion, useReducedMotion, type Variants } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, UtensilsCrossed, Sparkles, ShieldCheck, Clock } from 'lucide-react'

// Delicate calligraphic underline flourish below "Sweet Tradition"
function UnderlineFlourish() {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.svg
      viewBox="0 0 280 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[260px] sm:max-w-[280px] mt-0.5 text-brand pointer-events-none"
      aria-hidden="true"
      initial={shouldReduceMotion ? {} : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
    >
      <motion.path
        d="M4 12 C 55 18, 150 20, 276 6 C 200 16, 85 15, 35 8"
        stroke="url(#goldGradient)"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        initial={shouldReduceMotion ? {} : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, delay: 0.6, ease: 'easeOut' }}
      />
      <defs>
        <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C86A14" />
          <stop offset="50%" stopColor="#E28929" />
          <stop offset="100%" stopColor="#F5B254" />
        </linearGradient>
      </defs>
    </motion.svg>
  )
}

export default function AboutHeroAnimation() {
  const shouldReduceMotion = useReducedMotion()

  const scrollToJourney = (e: React.MouseEvent) => {
    e.preventDefault()
    const el = document.getElementById('our-journey')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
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
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: 'easeOut',
      },
    },
  }

  return (
    <div className="relative pt-6 pb-12 sm:pb-16 lg:pt-10 lg:pb-20 overflow-hidden">
      {/* Background ambient lighting */}
      <div
        className="absolute top-10 left-1/3 w-96 h-96 bg-saffron-100/40 rounded-full blur-3xl pointer-events-none -z-10"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 right-10 w-80 h-80 bg-amber-100/40 rounded-full blur-3xl pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="container-main">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-14">
          {/* Story Copy */}
          <motion.div
            className="w-full lg:w-1/2 space-y-5 sm:space-y-6 text-center lg:text-left flex flex-col items-center lg:items-start"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Heritage Eyebrow */}
            <motion.div variants={itemVariants}>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-saffron-100/90 border border-saffron-200 text-brand text-xs font-bold uppercase tracking-widest shadow-2xs">
                <Sparkles size={13} className="text-brand" />
                <span>OUR STORY · SINCE 1960</span>
              </div>
            </motion.div>

            {/* Main Heading */}
            <div className="space-y-0.5">
              <motion.h1
                variants={itemVariants}
                className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-[3.6rem] font-bold text-warm-900 leading-[1.12] tracking-tight"
              >
                Over 60 Years of
              </motion.h1>

              <motion.div
                variants={itemVariants}
                className="relative inline-block pt-1"
              >
                <span className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-[3.6rem] font-bold tracking-tight bg-gradient-to-r from-brand via-amber-600 to-amber-500 bg-clip-text text-transparent">
                  Sweet Tradition
                </span>
                <UnderlineFlourish />
              </motion.div>
            </div>

            {/* Description */}
            <motion.p
              variants={itemVariants}
              className="text-warm-700 text-sm sm:text-base md:text-lg leading-relaxed max-w-xl font-normal"
            >
              A legacy of authentic taste rooted in Dalsingsarai, Bihar. Handcrafting traditional sweets with the same uncompromised purity and generational recipes since 1960.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-3 sm:gap-4 flex-wrap pt-1 justify-center lg:justify-start"
            >
              <a
                href="#our-journey"
                onClick={scrollToJourney}
                className="btn btn-primary h-11 sm:h-12 px-6 sm:px-7 rounded-xl shadow-brand text-xs sm:text-sm font-semibold inline-flex items-center gap-2 group cursor-pointer"
              >
                <span>Discover Our Journey</span>
                <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
              </a>

              <Link
                href="/menu"
                className="btn btn-secondary h-11 sm:h-12 px-5 sm:px-6 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 bg-surface hover:bg-cream-100 border-warm-200"
              >
                <UtensilsCrossed size={15} className="text-brand" />
                <span>Explore Sweets</span>
              </Link>
            </motion.div>

            {/* Micro Highlights */}
            <motion.div
              variants={itemVariants}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4 border-t border-amber-100/80 w-full"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-warm-700">
                <ShieldCheck size={14} className="text-brand" /> 100% Pure Desi Dairy
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-warm-700">
                <Clock size={14} className="text-brand" /> Fresh Daily Preparation
              </span>
            </motion.div>
          </motion.div>

          {/* Right: Theme-Blended Craftsmanship Showcase (No Rigid Grid Box) */}
          <motion.div
            className="w-full lg:w-1/2 relative flex justify-center"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: 'easeOut' }}
          >
            <div className="relative w-full max-w-[500px] aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white/80 ring-1 ring-amber-200/60 bg-amber-50 group">
              <Image
                src="/images/shop/heritage-shopfront.jpg"
                alt="Traditional brass thalis of handcrafted sweets and heritage sweet shop craft in Dalsingsarai, Bihar"
                fill
                priority
                sizes="(max-width: 640px) 90vw, (max-width: 1024px) 480px, 500px"
                className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {/* Seamless Warm Radial & Bottom Vignette Overlay */}
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 pointer-events-none"
                aria-hidden="true"
              />

              {/* Floating Live Badge */}
              <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-amber-100 shadow-md flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-warm-900">Traditional Mithai Craft</span>
              </div>

              {/* Bottom Heritage Caption Strip */}
              <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 text-white flex items-center justify-between">
                <div>
                  <span className="font-display font-bold text-white text-xs sm:text-sm block leading-none">
                    Chamanlal Raskadam Bhandar
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-amber-300 font-medium mt-0.5 block">
                    Dalsingsarai, Bihar · Heritage Craft Since 1960
                  </span>
                </div>
                <span className="px-2.5 py-1 bg-brand text-white text-[10px] font-bold uppercase rounded-lg tracking-wider shadow-xs shrink-0">
                  Est. 1960
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
