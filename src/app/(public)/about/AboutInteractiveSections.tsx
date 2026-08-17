'use client'

import { motion, useReducedMotion, type Variants } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  UtensilsCrossed,
  Sparkles,
  Users,
  HeartHandshake,
  Clock,
  Award,
  CheckCircle2,
} from 'lucide-react'

// Delicate ornamental SVG flourish for section headers
function SectionFlourish({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block ${className}`}
      aria-hidden="true"
    >
      <path
        d="M0 10 H55 M105 10 H160"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.6"
      />
      <circle cx="63" cy="10" r="2.5" fill="currentColor" opacity="0.8" />
      <polygon points="80,4 86,10 80,16 74,10" fill="currentColor" />
      <circle cx="97" cy="10" r="2.5" fill="currentColor" opacity="0.8" />
    </svg>
  )
}

export default function AboutInteractiveSections() {
  const shouldReduceMotion = useReducedMotion()

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 25 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        delay: shouldReduceMotion ? 0 : i * 0.12,
        ease: 'easeOut',
      },
    }),
  }

  return (
    <>
      {/* ── OUR JOURNEY SECTION ── */}
      <section id="our-journey" className="py-14 sm:py-20 bg-cream-50/40 border-y border-amber-100/80 relative overflow-hidden">
        {/* Ambient warm background glow */}
        <div
          className="absolute top-1/3 left-10 w-96 h-96 bg-saffron-100/30 rounded-full blur-3xl pointer-events-none -z-10"
          aria-hidden="true"
        />

        <div className="container-main max-w-5xl">
          {/* Header */}
          <motion.div
            className="text-center max-w-2xl mx-auto mb-12 sm:mb-16"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <div className="flex items-center justify-center gap-2 text-brand font-semibold text-xs tracking-[0.2em] uppercase mb-2.5">
              <SectionFlourish className="w-16 text-brand" />
              <span>OUR JOURNEY</span>
              <SectionFlourish className="w-16 text-brand" />
            </div>

            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-warm-900 leading-tight">
              A Part of Dalsingsarai&apos;s Legacy
            </h2>

            <p className="text-warm-600 text-sm sm:text-base md:text-lg mt-3 leading-relaxed">
              From a dedicated local sweet shop in 1960 to a cherished household name across the region, our journey has been shaped by craftsmanship, pure ingredients, and generations of customer trust.
            </p>
          </motion.div>

          {/* Timeline Stream */}
          <div className="relative space-y-10 sm:space-y-14 before:absolute before:inset-0 before:left-5 md:before:left-1/2 before:-translate-x-px before:w-0.5 before:bg-gradient-to-b before:from-brand/20 before:via-brand before:to-brand/20 before:block">
            {/* Milestone 1: 1960 Founding */}
            <motion.div
              className="relative flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-10 pl-12 md:pl-0"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            >
              {/* Left Column (Content on Desktop) */}
              <div className="md:w-1/2 text-left md:text-right space-y-2.5 order-2 md:order-1">
                <span className="inline-block px-3 py-1 bg-saffron-100 text-brand text-xs font-bold uppercase tracking-wider rounded-lg border border-saffron-200/80">
                  Established 1960
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-warm-900 leading-snug">
                  The Beginning in Dalsingsarai
                </h3>
                <p className="text-warm-700 text-sm sm:text-base leading-relaxed">
                  Located on the bustling Dalsingsarai-Samastipur Road in Bihar, Chamanlal Raskadam Bhandar opened its doors with a simple standard: prepare traditional sweets using pure dairy, time-honoured recipes, and sincere hospitality.
                </p>
              </div>

              {/* Center Timeline Bead */}
              <div className="absolute left-0 md:relative md:left-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-brand to-brand-dark text-white font-display font-bold text-xs sm:text-sm flex items-center justify-center shadow-brand shrink-0 z-10 order-1 md:order-2 ring-4 ring-white">
                1960
              </div>

              {/* Right Column (Highlight Box) */}
              <div className="md:w-1/2 order-3 w-full">
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-amber-100 shadow-sm ring-1 ring-amber-50">
                  <div className="flex items-center gap-2 text-brand font-bold text-xs uppercase tracking-wider mb-1.5">
                    <Clock size={16} />
                    <span>Pure Heritage Standard</span>
                  </div>
                  <p className="text-warm-800 text-sm font-display italic leading-relaxed">
                    &ldquo;Respect the old recipes, never rush the slow-cooking process, and treat every customer like family.&rdquo;
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Milestone 2: Signature Raskadam */}
            <motion.div
              className="relative flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-10 pl-12 md:pl-0"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
            >
              {/* Left Column (Image Visual) */}
              <div className="md:w-1/2 order-3 md:order-1 w-full flex md:justify-end">
                <div className="relative w-full max-w-md aspect-[4/3] rounded-2xl overflow-hidden shadow-md border-2 border-white ring-1 ring-amber-200/80 bg-cream-100 group">
                  <Image
                    src="/images/sweets/raskadam.jpg"
                    alt="Signature Raskadam sweet by Chamanlal Raskadam Bhandar"
                    fill
                    sizes="(max-width: 768px) 100vw, 420px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-amber-950/30 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-lg text-xs font-bold text-warm-900 border border-white shadow-xs flex items-center justify-between">
                    <span>Our Signature Raskadam</span>
                    <span className="text-brand font-semibold">Fresh Daily</span>
                  </div>
                </div>
              </div>

              {/* Center Timeline Bead */}
              <div className="absolute left-0 md:relative md:left-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-brand to-brand-dark text-white font-bold text-base flex items-center justify-center shadow-brand shrink-0 z-10 order-1 md:order-2 ring-4 ring-white">
                ★
              </div>

              {/* Right Column (Story Content) */}
              <div className="md:w-1/2 text-left space-y-2.5 order-2 md:order-3">
                <span className="inline-block px-3 py-1 bg-saffron-100 text-brand text-xs font-bold uppercase tracking-wider rounded-lg border border-saffron-200/80">
                  Signature Delicacy
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-warm-900 leading-snug">
                  Mastering the Iconic Raskadam
                </h3>
                <p className="text-warm-700 text-sm sm:text-base leading-relaxed">
                  Our identity is anchored in our signature Raskadam — a delicate culinary art combining a soft chhena center enclosed in rich, slow-roasted granular khoya and light crumb. Prepared fresh every single morning, it has become synonymous with the taste of Dalsingsarai.
                </p>
              </div>
            </motion.div>

            {/* Milestone 3: 60+ Years of Celebrations */}
            <motion.div
              className="relative flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-10 pl-12 md:pl-0"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
            >
              {/* Left Column (Content) */}
              <div className="md:w-1/2 text-left md:text-right space-y-2.5 order-2 md:order-1">
                <span className="inline-block px-3 py-1 bg-saffron-100 text-brand text-xs font-bold uppercase tracking-wider rounded-lg border border-saffron-200/80">
                  Generations of Trust
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-warm-900 leading-snug">
                  Part of Every Family Celebration
                </h3>
                <p className="text-warm-700 text-sm sm:text-base leading-relaxed">
                  For more than six decades, generations of families have trusted our sweets for weddings, Chhath Puja, Diwali, and everyday gatherings. We take immense pride in continuing this rich tradition every day.
                </p>
              </div>

              {/* Center Timeline Bead */}
              <div className="absolute left-0 md:relative md:left-auto w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-brand to-brand-dark text-white font-display font-bold text-xs sm:text-sm flex items-center justify-center shadow-brand shrink-0 z-10 order-1 md:order-2 ring-4 ring-white">
                60+
              </div>

              {/* Right Column (Highlight) */}
              <div className="md:w-1/2 order-3 w-full">
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-amber-100 shadow-sm ring-1 ring-amber-50">
                  <div className="flex items-center gap-2 text-brand font-bold text-xs uppercase tracking-wider mb-1.5">
                    <Award size={16} />
                    <span>Lakhs of Happy Customers</span>
                  </div>
                  <p className="text-warm-700 text-sm leading-relaxed">
                    Honoured to be one of the most cherished and longstanding sweet destinations in Dalsingsarai and surrounding districts in Bihar.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── OUR PILLARS / PRINCIPLES OF OUR CRAFT ── */}
      <section className="py-14 sm:py-20 bg-cream-100/50 relative">
        <div className="container-main max-w-6xl">
          {/* Header */}
          <motion.div
            className="text-center max-w-xl mx-auto mb-12 sm:mb-14"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <div className="flex items-center justify-center gap-2 text-brand font-semibold text-xs tracking-[0.2em] uppercase mb-2.5">
              <SectionFlourish className="w-16 text-brand" />
              <span>OUR PILLARS</span>
              <SectionFlourish className="w-16 text-brand" />
            </div>

            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-warm-900 leading-tight">
              The Principles of Our Craft
            </h2>

            <p className="text-warm-600 text-sm sm:text-base mt-2.5">
              The four commitments that have guided our sweet making since 1960.
            </p>
          </motion.div>

          {/* 4 Premium Ivory Heritage Pillars Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {/* Card 1 */}
            <motion.div
              custom={0}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="bg-white rounded-2xl border border-amber-100/90 ring-1 ring-amber-50 p-6 shadow-xs hover:shadow-lg hover:border-brand/40 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-saffron-50 border border-saffron-200/80 flex items-center justify-center text-brand group-hover:scale-105 group-hover:bg-brand group-hover:text-white transition-all duration-300">
                    <UtensilsCrossed size={20} />
                  </div>
                  <span className="font-display text-lg font-bold text-amber-300/80 group-hover:text-brand transition-colors">
                    01
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-warm-900 mb-2">
                  Traditional Recipes
                </h3>
                <p className="text-warm-600 text-sm leading-relaxed">
                  Handcrafted using authentic recipes preserved over 60 years without shortcuts, premixes, or artificial substitutes.
                </p>
              </div>
              <div className="mt-5 pt-3.5 border-t border-amber-100/60 flex items-center gap-2 text-xs font-semibold text-brand">
                <CheckCircle2 size={14} />
                <span>Time-Tested Methods</span>
              </div>
            </motion.div>

            {/* Card 2 */}
            <motion.div
              custom={1}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="bg-white rounded-2xl border border-amber-100/90 ring-1 ring-amber-50 p-6 shadow-xs hover:shadow-lg hover:border-brand/40 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-saffron-50 border border-saffron-200/80 flex items-center justify-center text-brand group-hover:scale-105 group-hover:bg-brand group-hover:text-white transition-all duration-300">
                    <Sparkles size={20} />
                  </div>
                  <span className="font-display text-lg font-bold text-amber-300/80 group-hover:text-brand transition-colors">
                    02
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-warm-900 mb-2">
                  Fresh Daily
                </h3>
                <p className="text-warm-600 text-sm leading-relaxed">
                  Prepared fresh every single morning in small batches to guarantee unmatched aroma, softness, and rich natural flavor.
                </p>
              </div>
              <div className="mt-5 pt-3.5 border-t border-amber-100/60 flex items-center gap-2 text-xs font-semibold text-brand">
                <CheckCircle2 size={14} />
                <span>Small Batch Craft</span>
              </div>
            </motion.div>

            {/* Card 3 */}
            <motion.div
              custom={2}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="bg-white rounded-2xl border border-amber-100/90 ring-1 ring-amber-50 p-6 shadow-xs hover:shadow-lg hover:border-brand/40 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-saffron-50 border border-saffron-200/80 flex items-center justify-center text-brand group-hover:scale-105 group-hover:bg-brand group-hover:text-white transition-all duration-300">
                    <Users size={20} />
                  </div>
                  <span className="font-display text-lg font-bold text-amber-300/80 group-hover:text-brand transition-colors">
                    03
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-warm-900 mb-2">
                  Celebration & Joy
                </h3>
                <p className="text-warm-600 text-sm leading-relaxed">
                  A cherished staple for weddings, Chhath Puja, Diwali, and family gatherings across generations in Bihar.
                </p>
              </div>
              <div className="mt-5 pt-3.5 border-t border-amber-100/60 flex items-center gap-2 text-xs font-semibold text-brand">
                <CheckCircle2 size={14} />
                <span>Festival Staple</span>
              </div>
            </motion.div>

            {/* Card 4 */}
            <motion.div
              custom={3}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="bg-white rounded-2xl border border-amber-100/90 ring-1 ring-amber-50 p-6 shadow-xs hover:shadow-lg hover:border-brand/40 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-saffron-50 border border-saffron-200/80 flex items-center justify-center text-brand group-hover:scale-105 group-hover:bg-brand group-hover:text-white transition-all duration-300">
                    <HeartHandshake size={20} />
                  </div>
                  <span className="font-display text-lg font-bold text-amber-300/80 group-hover:text-brand transition-colors">
                    04
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-warm-900 mb-2">
                  Enduring Trust
                </h3>
                <p className="text-warm-600 text-sm leading-relaxed">
                  A warm relationship cultivated across six decades through uncompromising purity, honesty, and genuine hospitality.
                </p>
              </div>
              <div className="mt-5 pt-3.5 border-t border-amber-100/60 flex items-center gap-2 text-xs font-semibold text-brand">
                <CheckCircle2 size={14} />
                <span>60+ Years Purity</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── TASTE THE TRADITION / CTA BANNER ── */}
      <section className="py-14 sm:py-18 bg-white border-t border-amber-100/80">
        <div className="container-main max-w-4xl text-center">
          <motion.div
            className="bg-gradient-to-br from-cream-50 via-saffron-50/50 to-cream-50 rounded-3xl p-8 sm:p-12 border border-amber-200/80 shadow-sm relative overflow-hidden"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            {/* Ambient accent */}
            <div
              className="absolute -right-10 -bottom-10 w-60 h-60 bg-brand/10 rounded-full blur-2xl pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-center gap-2 text-brand font-semibold text-xs tracking-[0.2em] uppercase">
                <SectionFlourish className="w-16 text-brand" />
                <span>EXPERIENCE OUR TASTE</span>
                <SectionFlourish className="w-16 text-brand" />
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-bold text-warm-900">
                Taste 60 Years of Authentic Sweet Heritage
              </h2>

              <p className="text-warm-700 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
                Explore our full selection of freshly prepared sweets online, or visit our shop on Dalsingsarai-Samastipur Road to experience our authentic taste in person.
              </p>

              <div className="pt-4 flex items-center justify-center gap-4 flex-wrap">
                <Link
                  href="/menu"
                  className="btn btn-primary h-12 px-8 rounded-xl shadow-brand text-sm font-semibold inline-flex items-center gap-2 group"
                >
                  <span>Explore Our Menu</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  href="/contact"
                  className="btn btn-secondary h-12 px-6 rounded-xl text-sm font-semibold bg-white border-amber-200 hover:bg-cream-50"
                >
                  <span>Visit Our Store</span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  )
}
