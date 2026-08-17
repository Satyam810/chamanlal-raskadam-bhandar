'use client'

import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { Sunrise, BookOpen, Leaf, Sparkles, Award, ShieldCheck, ChevronRight } from 'lucide-react'
import Link from 'next/link'

const PILLARS = [
  {
    num: '01',
    icon: <Sunrise size={22} className="text-brand" />,
    title: 'Fresh Daily',
    desc: 'Every sweet is handcrafted early each morning on Dalsingsarai-Samastipur Road. Never day-old stock.',
    tag: 'Handmade Every Morning',
  },
  {
    num: '02',
    icon: <BookOpen size={22} className="text-brand" />,
    title: 'Traditional Recipes',
    desc: 'Original recipes preserved and handed down since 1960. Pure, authentic mithai craft without shortcuts.',
    tag: 'Generational Craft',
  },
  {
    num: '03',
    icon: <Leaf size={22} className="text-brand" />,
    title: 'Pure Quality Dairy',
    desc: 'Sourced diligently with pure khoya, fresh chhena, fine sugar, and wholesome nuts in every single batch.',
    tag: '100% Desi Ingredients',
  },
]

export default function HomeStorySection() {
  const shouldReduceMotion = useReducedMotion()

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.15,
        delayChildren: shouldReduceMotion ? 0 : 0.1,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: 'easeOut' },
    },
  }

  return (
    <section
      id="our-story"
      className="section-padding bg-gradient-to-b from-cream-50 via-warm-50/60 to-cream-50 relative overflow-hidden"
    >
      {/* Subtle warm background glows */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-full max-w-4xl h-72 bg-saffron-100/40 rounded-full blur-3xl pointer-events-none -z-10"
        aria-hidden="true"
      />

      <div className="container-main">
        <motion.div
          className="max-w-4xl mx-auto text-center space-y-4 mb-12 sm:mb-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {/* Eyebrow */}
          <motion.div variants={itemVariants} className="inline-flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-saffron-100/90 border border-saffron-200 text-brand text-xs font-bold uppercase tracking-widest shadow-2xs">
              <Sparkles size={13} className="text-brand" />
              <span>OUR STORY · SINCE 1960</span>
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h2
            variants={itemVariants}
            className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-warm-900 leading-tight"
          >
            60+ Years of <span className="text-brand">Sweet Tradition</span>
          </motion.h2>

          {/* Story paragraphs */}
          <motion.div variants={itemVariants} className="space-y-4 max-w-2xl mx-auto">
            <p className="text-warm-700 text-base sm:text-lg leading-relaxed">
              For over six decades, Chamanlal Raskadam Bhandar has stood on the Dalsingsarai–Samastipur Road as more than just a sweet shop. It is a cherished legacy — a place where families have gathered for generations to celebrate weddings, festivals, and life&apos;s sweetest milestones.
            </p>
            <p className="text-warm-600 text-sm sm:text-base leading-relaxed">
              Our craft is anchored in three unwavering principles: sourcing only the purest dairy, honoring heritage recipes without shortcuts, and handcrafting each sweet fresh on the morning it is served.
            </p>
          </motion.div>
        </motion.div>

        {/* ── 3 Modern Interactive Pillar Cards ── */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
        >
          {PILLARS.map((pillar) => (
            <motion.div
              key={pillar.title}
              variants={itemVariants}
              whileHover={shouldReduceMotion ? {} : { y: -6, transition: { duration: 0.25 } }}
              className="bg-white/95 backdrop-blur-xs rounded-2xl sm:rounded-3xl border border-amber-100/90 ring-1 ring-amber-50 p-6 sm:p-7 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between relative group overflow-hidden"
            >
              {/* Subtle top gold gradient border accent on hover */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="space-y-4">
                {/* Header row: Icon shield + Index Number */}
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-saffron-50 border border-saffron-200 flex items-center justify-center text-brand group-hover:scale-105 group-hover:bg-saffron-100/90 transition-all duration-300 shadow-xs">
                    {pillar.icon}
                  </div>
                  <span className="font-display text-2xl font-bold text-amber-200/80 group-hover:text-brand/40 transition-colors">
                    {pillar.num}
                  </span>
                </div>

                {/* Content */}
                <div>
                  <h3 className="font-display text-xl font-bold text-warm-900 mb-2 group-hover:text-brand transition-colors">
                    {pillar.title}
                  </h3>
                  <p className="text-warm-600 text-xs sm:text-sm leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </div>

              {/* Tag pill at bottom */}
              <div className="pt-5 mt-4 border-t border-amber-100/60 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-warm-500 uppercase tracking-wider">
                  {pillar.tag}
                </span>
                <ShieldCheck size={14} className="text-brand/70" />
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Story CTA button */}
        <motion.div
          className="text-center mt-10 sm:mt-12"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <Link
            href="/about"
            className="btn btn-ghost inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark transition-colors"
          >
            <span>Read Our Complete 60-Year Story</span>
            <ChevronRight size={16} />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
