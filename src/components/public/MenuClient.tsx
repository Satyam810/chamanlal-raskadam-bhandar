'use client'

import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  Search,
  AlertTriangle,
  X,
  Sparkles,
  ShieldCheck,
  Clock,
  MessageCircle,
  Phone,
  Filter,
} from 'lucide-react'
import { cn, getWhatsAppUrl } from '@/lib/utils'
import { ProductCard } from '@/components/ui/ProductCard'
import type { Product, Category, BusinessSettings } from '@/types'

interface MenuClientProps {
  initialProducts: Product[]
  categories: Category[]
  settings: BusinessSettings
}

export default function MenuClient({
  initialProducts,
  categories,
  settings,
}: MenuClientProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const shouldReduceMotion = useReducedMotion()

  // Filter products by category and search term
  const filteredProducts = useMemo(() => {
    let products = initialProducts.filter((p) => !p.is_archived)

    if (activeCategory !== 'all') {
      const category = categories.find((c) => c.slug === activeCategory)
      if (category) {
        products = products.filter(
          (p) => p.category_id === category.id || p.category?.slug === activeCategory
        )
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description?.toLowerCase().includes(q) ?? false)
      )
    }

    return products
  }, [initialProducts, categories, activeCategory, searchQuery])

  // Count items per category for badges
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: initialProducts.filter((p) => !p.is_archived).length,
    }
    categories.forEach((cat) => {
      counts[cat.slug] = initialProducts.filter(
        (p) =>
          !p.is_archived &&
          (p.category_id === cat.id || p.category?.slug === cat.slug)
      ).length
    })
    return counts
  }, [initialProducts, categories])

  const whatsapp = settings.whatsapp || settings.mobile || null

  return (
    <div className="page-enter bg-cream-50/50 min-h-screen">
      {/* ── Shop Status Alert ── */}
      {settings.shop_status !== 'open' && (
        <div
          className={cn(
            'border-b px-4 py-3',
            settings.shop_status === 'closed'
              ? 'bg-red-50 text-red-800 border-red-200'
              : 'bg-amber-50 text-amber-900 border-amber-200'
          )}
        >
          <div className="container-main flex items-center gap-3">
            <AlertTriangle size={18} className="shrink-0 text-brand" />
            <p className="text-xs sm:text-sm font-medium">
              {settings.closure_message ??
                (settings.shop_status === 'closed'
                  ? 'The shop is currently closed for new orders. You can explore our sweets menu anytime.'
                  : 'The shop is temporarily closed. Please check back soon.')}
            </p>
          </div>
        </div>
      )}

      {/* ── Page Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-cream-100/90 via-cream-50 to-cream-50/50 pt-10 sm:pt-14 pb-8 sm:pb-10 border-b border-amber-100/80">
        {/* Subtle background ambient blur */}
        <div
          className="absolute top-0 right-1/4 w-80 h-80 bg-saffron-100/50 rounded-full blur-3xl pointer-events-none -z-10"
          aria-hidden="true"
        />

        <div className="container-main">
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="max-w-3xl space-y-3"
          >
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-saffron-100/90 border border-saffron-200 text-brand text-xs font-bold uppercase tracking-wider">
              <Sparkles size={13} className="text-brand" />
              <span>HANDCRAFTED DAILY · SINCE 1960</span>
            </div>

            {/* Title */}
            <h1 className="font-display text-[clamp(1.35rem,4.8vw,3rem)] font-bold text-warm-900 leading-tight whitespace-nowrap sm:whitespace-normal">
              Our Traditional <span className="text-brand">Sweets Menu</span>
            </h1>

            {/* Subtitle */}
            <p className="text-warm-700 text-sm sm:text-base md:text-lg leading-relaxed max-w-2xl">
              Prepared fresh every morning in Dalsingsarai with 100% pure milk khoya, real desi ghee, and generational recipes.
            </p>

            {/* Trust highlights */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 pt-2 text-xs font-semibold text-warm-600">
              <span className="inline-flex items-center gap-1.5 bg-white/80 px-3 py-1 rounded-full border border-amber-100 shadow-2xs">
                <ShieldCheck size={14} className="text-brand" /> Pure Ingredients
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/80 px-3 py-1 rounded-full border border-amber-100 shadow-2xs">
                <Clock size={14} className="text-brand" /> Made Fresh Daily
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/80 px-3 py-1 rounded-full border border-amber-100 shadow-2xs">
                <Sparkles size={14} className="text-brand" /> No Preservatives
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Sticky Category Filter Bar & Live Search ── */}
      <div className="sticky top-0 z-30 py-2.5 sm:py-3 bg-cream-50/90 backdrop-blur-md border-b border-amber-200/50">
        <div className="container-main">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-amber-100/90 shadow-xs p-2 sm:p-2.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Category scroll tabs */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0 touch-pan-x no-scrollbar shrink-0"
              style={{ scrollbarWidth: 'none' }}
              role="tablist"
              aria-label="Sweet categories"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'all'}
                onClick={() => setActiveCategory('all')}
                className={cn(
                  'px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 flex items-center gap-1.5',
                  activeCategory === 'all'
                    ? 'bg-brand text-white shadow-brand shadow-xs font-bold'
                    : 'bg-warm-100/80 text-warm-700 hover:bg-warm-200/80 hover:text-warm-900'
                )}
              >
                <span>All Sweets</span>
                <span
                  className={cn(
                    'text-[10px] px-1.5 py-0.2 rounded-full font-bold',
                    activeCategory === 'all'
                      ? 'bg-white/25 text-white'
                      : 'bg-warm-200 text-warm-700'
                  )}
                >
                  {categoryCounts['all'] ?? 0}
                </span>
              </button>

              {categories
                .filter((c) => c.is_active)
                .sort((a, b) => a.sort_order - b.sort_order)
                .map((cat) => {
                  const isActive = activeCategory === cat.slug
                  const count = categoryCounts[cat.slug] ?? 0
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(cat.slug)}
                      className={cn(
                        'px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 flex items-center gap-1.5',
                        isActive
                          ? 'bg-brand text-white shadow-brand shadow-xs font-bold'
                          : 'bg-warm-100/80 text-warm-700 hover:bg-warm-200/80 hover:text-warm-900'
                      )}
                    >
                      <span>{cat.name}</span>
                      {count > 0 && (
                        <span
                          className={cn(
                            'text-[10px] px-1.5 py-0.2 rounded-full font-bold',
                            isActive
                              ? 'bg-white/25 text-white'
                              : 'bg-warm-200 text-warm-700'
                          )}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  )
                })}
            </div>

            {/* Live Search Box */}
            <div className="relative grow md:max-w-xs">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-400 pointer-events-none"
              />
              <input
                type="search"
                className="w-full pl-9 pr-8 py-1.5 rounded-xl text-xs sm:text-sm bg-warm-50/80 border border-amber-200/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand transition-all text-warm-900 placeholder:text-warm-400"
                placeholder="Search raskadam, ladoo, barfi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-warm-400 hover:text-warm-700 p-0.5"
                  aria-label="Clear search query"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Products Grid Section ── */}
      <section className="section-padding">
        <div className="container-main">
          {/* Result Count and Active Filters */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <p className="text-xs sm:text-sm text-warm-600 font-medium">
              Showing{' '}
              <span className="font-bold text-warm-900">{filteredProducts.length}</span>{' '}
              {filteredProducts.length === 1 ? 'sweet' : 'sweets'}
              {searchQuery && (
                <>
                  {' '}
                  matching &ldquo;
                  <span className="text-brand font-bold">{searchQuery}</span>
                  &rdquo;
                </>
              )}
              {activeCategory !== 'all' && (
                <>
                  {' '}
                  in{' '}
                  <span className="text-brand font-bold">
                    {categories.find((c) => c.slug === activeCategory)?.name}
                  </span>
                </>
              )}
            </p>

            {(activeCategory !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all')
                  setSearchQuery('')
                }}
                className="text-xs font-bold text-brand hover:text-brand-dark transition-colors inline-flex items-center gap-1"
              >
                <span>Reset Filters</span>
                <X size={12} />
              </button>
            )}
          </div>

          {/* Cards Grid with Staggered Entrance */}
          {filteredProducts.length > 0 ? (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
              layout
            >
              <AnimatePresence>
                {filteredProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    className="h-full"
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            /* Empty State */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md mx-auto text-center py-16 sm:py-20 px-6 rounded-3xl bg-white/90 border border-amber-100 shadow-xs space-y-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-saffron-50 border border-saffron-200 flex items-center justify-center text-brand mx-auto shadow-xs">
                <Search size={28} />
              </div>
              <h3 className="font-display text-xl font-bold text-warm-900">
                No Sweets Found
              </h3>
              <p className="text-xs sm:text-sm text-warm-600 leading-relaxed">
                {searchQuery
                  ? `We couldn't find any sweets matching "${searchQuery}". Please try another name or clear your search.`
                  : 'No sweets are currently listed under this category.'}
              </p>
              <button
                type="button"
                className="btn btn-primary btn-md rounded-xl shadow-brand text-xs font-bold"
                onClick={() => {
                  setActiveCategory('all')
                  setSearchQuery('')
                }}
              >
                View All Sweets
              </button>
            </motion.div>
          )}
        </div>
      </section>

      {/* ── Bulk Celebration Order Help Banner ── */}
      <section className="py-6 sm:py-8 bg-cream-50/70 border-t border-amber-100">
        <div className="container-main">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#1C1109] to-[#140C07] text-cream-100 p-5 sm:p-7 text-center border border-amber-900/50 shadow-sm max-w-3xl mx-auto">
            {/* Subtle luxury ambient glow */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-16 bg-brand/20 blur-2xl rounded-full pointer-events-none" />

            <div className="relative z-10 space-y-2.5 max-w-xl mx-auto">
              {/* Centered Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/10 border border-amber-400/30 text-[11px] font-bold uppercase tracking-wider text-amber-300 shadow-xs mx-auto">
                <Sparkles size={12} className="text-amber-300" />
                <span>Bulk Orders &amp; Weddings</span>
              </div>

              {/* Centered Heading */}
              <h3 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight leading-snug">
                Planning a Wedding or Special Celebration?
              </h3>

              {/* Centered Description */}
              <p className="text-xs sm:text-sm text-cream-200 leading-relaxed max-w-md mx-auto">
                Custom packaging, freshly packed mithai boxes, and direct event dispatch across Dalsingsarai and Samastipur.
              </p>

              {/* Centered Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1.5">
                {whatsapp && (
                  <a
                    href={getWhatsAppUrl(
                      whatsapp,
                      'Hello! I would like to inquire about bulk sweets & celebration orders for an upcoming event.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm sm:btn-md bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold rounded-xl shadow-xs text-xs inline-flex items-center gap-1.5 transition-all hover:scale-[1.02]"
                  >
                    <MessageCircle size={15} />
                    <span>Inquire on WhatsApp</span>
                  </a>
                )}
                {settings.mobile && (
                  <a
                    href={`tel:${settings.mobile.replace(/\s+/g, '')}`}
                    className="btn btn-sm sm:btn-md bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold rounded-xl text-xs inline-flex items-center gap-1.5 transition-all"
                  >
                    <Phone size={14} />
                    <span>Call Store</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
