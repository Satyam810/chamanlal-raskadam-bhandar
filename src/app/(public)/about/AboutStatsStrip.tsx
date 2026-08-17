'use client'

import { motion, useReducedMotion, type Variants } from 'framer-motion'
import {
  UtensilsCrossed,
  Users,
  Award,
  MapPin,
  Sparkles,
} from 'lucide-react'

const STATS = [
  {
    icon: UtensilsCrossed,
    value: '100+',
    label: 'Traditional Sweets',
    sub: 'Daily Fresh Recipes',
  },
  {
    icon: Users,
    value: 'Lakhs of',
    label: 'Happy Customers',
    sub: 'Generations of Trust',
  },
  {
    icon: Award,
    value: '60+',
    label: 'Years of Heritage',
    sub: 'Crafted Since 1960',
  },
  {
    icon: MapPin,
    value: 'Dalsingsarai',
    label: 'Bihar, India',
    sub: 'Samastipur Road',
  },
]

export default function AboutStatsStrip() {
  const shouldReduceMotion = useReducedMotion()

  const containerVariants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: 'easeOut',
        staggerChildren: shouldReduceMotion ? 0 : 0.1,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, scale: shouldReduceMotion ? 1 : 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  }

  return (
    <section className="relative z-10 -mt-3 sm:-mt-6 mb-12 sm:mb-16">
      {/* Ambient background glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-24 bg-saffron-200/30 rounded-full blur-2xl pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="container-main">
        <motion.div
          className="bg-white/95 backdrop-blur-md border border-amber-100/90 ring-1 ring-amber-100/50 rounded-2xl sm:rounded-3xl shadow-xl p-4 sm:p-6 lg:p-7"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:divide-x divide-amber-100/80">
            {STATS.map((stat, idx) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={stat.label}
                  variants={itemVariants}
                  whileHover={shouldReduceMotion ? {} : { y: -3, transition: { duration: 0.2 } }}
                  className={`flex items-center gap-3 sm:gap-4.5 p-2 sm:p-3 rounded-2xl transition-colors hover:bg-cream-50/80 group ${
                    idx > 0 ? 'lg:pl-6' : ''
                  }`}
                >
                  {/* Icon Container with Gradient & Micro-interaction */}
                  <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-2xl bg-gradient-to-br from-saffron-50 via-amber-50 to-saffron-100/80 border border-saffron-200/90 flex items-center justify-center text-brand shrink-0 shadow-xs group-hover:scale-108 group-hover:border-brand/40 group-hover:shadow-brand transition-all duration-300">
                    <Icon size={22} className="group-hover:rotate-6 transition-transform duration-300" />
                  </div>

                  {/* Stat Text */}
                  <div className="space-y-0.5 overflow-hidden">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display text-xl sm:text-2xl lg:text-[1.75rem] font-bold text-warm-900 leading-none tracking-tight group-hover:text-brand transition-colors">
                        {stat.value}
                      </span>
                    </div>

                    <span className="text-xs sm:text-[13px] text-warm-800 font-semibold block leading-tight truncate">
                      {stat.label}
                    </span>

                    <span className="text-[10px] text-amber-600 font-medium block leading-none truncate">
                      {stat.sub}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
