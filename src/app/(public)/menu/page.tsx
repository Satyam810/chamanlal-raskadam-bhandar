'use client'

/**
 * Menu Page — Chamanlal Raskadam Bhandar
 * Lists all products with category filter tabs and search.
 * Phase 1: Uses mock data. Phase 2: Replace with Supabase queries.
 */

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, ShoppingCart, AlertTriangle, X, Package } from 'lucide-react'
import { mockProducts, mockCategories, mockBusinessSettings } from '@/lib/mock-data'
import { useCartStore } from '@/store/cart'
import { formatPrice, cn } from '@/lib/utils'
import { ProductCard } from '@/components/ui/ProductCard'
import type { Product } from '@/types'

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function MenuPage() {
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const settings = mockBusinessSettings

  const filteredProducts = useMemo(() => {
    let products = mockProducts.filter((p) => !p.is_archived)

    if (activeCategory !== 'all') {
      const category = mockCategories.find((c) => c.slug === activeCategory)
      if (category) {
        products = products.filter((p) => p.category_id === category.id)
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
  }, [activeCategory, searchQuery])

  return (
    <div className="page-enter">
      {/* Shop Closed Banner */}
      {settings.shop_status !== 'open' && (
        <div
          className={cn(
            'border-b',
            settings.shop_status === 'closed'
              ? 'bg-red-50 text-red-700 border-red-700'
              : 'bg-orange-50 text-orange-800 border-orange-800'
          )}
        >
          <div className="container-main py-3 flex items-center gap-3">
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
            <p style={{ fontSize: '0.9375rem', fontWeight: 500 }}>
              {settings.closure_message ??
                (settings.shop_status === 'closed'
                  ? 'The shop is currently closed. You can browse our sweets but orders cannot be placed right now.'
                  : 'The shop is temporarily closed. Please check back soon.')}
            </p>
          </div>
        </div>
      )}

      {/* Page Header */}
      <section className="bg-gradient-to-br from-cream-50 to-saffron-50 border-b border-border py-8 sm:py-12 md:py-14">
        <div className="container-main">
          <div className="section-tag">Our Selection</div>
          <h1 className="section-title" style={{ marginBottom: '0.5rem' }}>
            Our Sweets
          </h1>
          <p className="section-subtitle">
            Handcrafted daily with the finest ingredients — tradition in every bite.
          </p>
        </div>
      </section>

      {/* Sticky Filters */}
      <div className="sticky top-0 z-20 bg-surface border-b border-border shadow-sm">
        <div className="container-main">
          <div className="flex flex-col sm:flex-row gap-3 py-3">
            {/* Category tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 shrink-0 touch-pan-x" style={{ scrollbarWidth: 'none' }}>
              <button
                className={cn(
                  'btn btn-sm shrink-0 whitespace-nowrap',
                  activeCategory === 'all' ? 'btn-primary' : 'btn-ghost'
                )}
                onClick={() => setActiveCategory('all')}
              >
                All Sweets
              </button>
              {mockCategories
                .filter((c) => c.is_active)
                .sort((a, b) => a.sort_order - b.sort_order)
                .map((category) => (
                  <button
                    key={category.id}
                    className={cn(
                      'btn btn-sm shrink-0 whitespace-nowrap',
                      activeCategory === category.slug ? 'btn-primary' : 'btn-ghost'
                    )}
                    onClick={() => setActiveCategory(category.slug)}
                  >
                    {category.name}
                  </button>
                ))}
            </div>

            {/* Search */}
            <div className="relative grow min-w-[180px]">
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="search"
                className="form-input"
                placeholder="Search sweets…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  paddingLeft: '2.25rem',
                  paddingRight: searchQuery ? '2.25rem' : '0.875rem',
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.125rem',
                  }}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Products Section */}
      <section className="section-padding">
        <div className="container-main">
          {/* Results label */}
          <p
            style={{
              fontSize: '0.875rem',
              color: 'var(--color-text-muted)',
              marginBottom: '1.5rem',
            }}
          >
            {filteredProducts.length === 0
              ? 'No sweets found'
              : `${filteredProducts.length} sweet${filteredProducts.length === 1 ? '' : 's'}`}
            {searchQuery && (
              <>
                {' '}for &ldquo;
                <strong style={{ color: 'var(--color-text)' }}>{searchQuery}</strong>
                &rdquo;
              </>
            )}
            {activeCategory !== 'all' && (
              <>
                {' '}in{' '}
                <strong style={{ color: 'var(--color-text)' }}>
                  {mockCategories.find((c) => c.slug === activeCategory)?.name}
                </strong>
              </>
            )}
          </p>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            /* Empty state */
            <div
              className="flex flex-col items-center justify-center text-center"
              style={{ paddingBlock: 'clamp(3rem, 8vw, 6rem)' }}
            >
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--color-cream-200)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem',
                }}
              >
                <Search size={32} style={{ color: 'var(--color-warm-400)' }} />
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.375rem',
                  color: 'var(--color-warm-dark)',
                  marginBottom: '0.5rem',
                }}
              >
                No sweets found
              </h3>
              <p
                style={{
                  color: 'var(--color-text-muted)',
                  fontSize: '0.9375rem',
                  maxWidth: '36ch',
                  marginBottom: '1.5rem',
                }}
              >
                {searchQuery
                  ? `We couldn't find any sweets matching "${searchQuery}". Try a different term.`
                  : 'No sweets are available in this category yet. Check back soon!'}
              </p>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setActiveCategory('all')
                  setSearchQuery('')
                }}
              >
                View all sweets
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
