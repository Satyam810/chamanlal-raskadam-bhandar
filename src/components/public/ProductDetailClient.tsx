'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight, ArrowLeft, Plus, Minus, ShoppingBag } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { useCartStore } from '@/store/cart'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import type { Product } from '@/types'

interface ProductDetailClientProps {
  product: Product
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addItem } = useCartStore()
  const { toast } = useToast()
  const [quantity, setQuantity] = useState(1)

  const category = product.category
  const primaryImage = product.primary_image || product.images?.[0]
  const isPlaceholder = primaryImage?.url.includes('/images/sweets/')

  const handleAddToCart = () => {
    addItem({
      product_id: product.id,
      product_name: product.name,
      unit_price: product.price,
      quantity,
      unit: product.unit,
      image_url: primaryImage?.url || null,
      slug: product.slug,
    })
    toast({
      title: 'Added to Cart',
      description: `${quantity} ${product.unit} of ${product.name} added.`,
      type: 'success',
    })
  }

  return (
    <>
      <div className="container-main section-padding min-h-[calc(100vh-100px)] pb-32 md:pb-16">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-warm-500 mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand transition-colors">Home</Link>
          <ChevronRight size={14} />
          <Link href="/menu" className="hover:text-brand transition-colors">Menu</Link>
          <ChevronRight size={14} />
          <span className="text-warm-800 font-medium" aria-current="page">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          {/* Image Section */}
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-cream-100 shadow-md">
            {primaryImage ? (
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt_text || product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-warm-400">
                No image available
              </div>
            )}
            {isPlaceholder && (
              <div className="placeholder-notice">PLACEHOLDER IMAGE</div>
            )}
          </div>

          {/* Details Section */}
          <div className="flex flex-col justify-center">
            {category && (
              <div className="mb-4">
                <Badge variant="brand">{category.name}</Badge>
              </div>
            )}
            
            <h1 className="section-title mb-4">{product.name}</h1>
            
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-2xl font-bold text-warm-900">
                {product.price !== null ? formatPrice(product.price) : 'Price on Request'}
              </span>
              <span className="text-warm-500 text-sm">
                per {product.unit}
              </span>
            </div>

            {!product.is_available && (
              <div className="mb-6">
                <Badge variant="error">Currently Unavailable</Badge>
              </div>
            )}

            {product.description && (
              <p className="text-warm-600 mb-8 leading-relaxed">
                {product.description}
              </p>
            )}

            <div className="divider mb-8" />

            {product.is_available ? (
              product.price !== null ? (
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  {/* Quantity Selector */}
                  <div className="flex items-center border-2 border-border-strong rounded-md bg-white h-12 w-full sm:w-auto">
                    <button
                      type="button"
                      className="px-4 text-warm-500 hover:text-brand transition-colors h-full flex items-center justify-center"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={18} />
                    </button>
                    <span className="w-12 text-center font-medium text-warm-900 select-none">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      className="px-4 text-warm-500 hover:text-brand transition-colors h-full flex items-center justify-center"
                      onClick={() => setQuantity(quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={18} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary h-12 flex-1 text-base font-bold shadow-brand"
                    onClick={handleAddToCart}
                  >
                    <ShoppingBag size={18} />
                    Add to Cart
                  </button>
                </div>
              ) : (
                <div className="p-5 bg-saffron-50 rounded-xl border border-saffron-200 text-warm-900 mb-8 space-y-3">
                  <p className="font-semibold text-base">Seasonal / Market Price</p>
                  <p className="text-sm text-warm-700 leading-relaxed">
                    This specialty item is prepared fresh to order at daily market rate. Please contact the shop directly for today&apos;s price and availability.
                  </p>
                  <Link href="/contact" className="btn btn-primary btn-sm inline-flex">
                    Contact Shop
                  </Link>
                </div>
              )
            ) : (
              <div className="p-4 bg-cream-100 rounded-lg border border-border text-warm-600 text-sm mb-8">
                We&apos;re sorry, this item is temporarily out of stock. Please check back later.
              </div>
            )}

            <div className="mt-12">
              <Link href="/menu" className="inline-flex items-center gap-2 text-brand hover:text-brand-dark transition-colors font-medium text-sm min-h-[44px]">
                <ArrowLeft size={16} />
                Back to Menu
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      {/* ── Sticky Mobile Action Bar ── */}
      {product.is_available && product.price !== null && (
        <div 
          className="fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border shadow-[0_-4px_12px_rgba(0,0,0,0.05)] p-4 md:hidden pb-[calc(1rem+env(safe-area-inset-bottom))] transition-transform duration-300"
        >
          <div className="flex items-center justify-between gap-4 max-w-[800px] mx-auto">
            <div className="flex flex-col">
              <span className="text-sm text-text-muted font-medium">Total</span>
              <span className="text-lg font-bold text-warm-900 leading-none">
                {formatPrice(product.price * quantity)}
              </span>
            </div>
            
            <button
              type="button"
              className="btn btn-primary h-12 flex-1 shadow-brand min-w-[140px]"
              onClick={handleAddToCart}
            >
              Add to Cart
            </button>
          </div>
        </div>
      )}
    </>
  )
}
