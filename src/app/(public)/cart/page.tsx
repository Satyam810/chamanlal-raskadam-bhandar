'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Trash2, ArrowRight, ArrowLeft, Plus, Minus, ShoppingBag } from 'lucide-react'

import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import type { BusinessSettings } from '@/types'

export default function CartPage() {
  const router = useRouter()
  const { items, updateQuantity, removeItem, getTotal, getItemCount, hasUnavailablePrices } = useCartStore()
  const [settings, setSettings] = useState<BusinessSettings | null>(null)
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch for local storage state & set tab title
  useEffect(() => {
    document.title = 'Your Cart | Chamanlal Raskadam Bhandar'
    setMounted(true)
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings')
        if (res.ok) {
          const data = await res.json()
          setSettings(data)
        }
      } catch (err) {
        console.error('Failed to load settings:', err)
      }
    }
    loadSettings()
  }, [])

  if (!mounted) {
    return (
      <div className="container-main section-padding min-h-[60vh] flex items-center justify-center">
        <div className="skeleton w-32 h-8 rounded-full" />
      </div>
    )
  }

  const isClosed =
    settings?.shop_status === 'closed' || settings?.shop_status === 'temporarily_closed'
  const hasUnpriced = hasUnavailablePrices()

  if (items.length === 0) {
    return (
      <div className="container-main section-padding min-h-[70vh] flex flex-col items-center justify-center text-center">
        <div className="w-24 h-24 bg-cream-100 rounded-full flex items-center justify-center text-brand mb-6 shadow-sm">
          <ShoppingBag size={48} strokeWidth={1.5} />
        </div>
        <h1 className="section-title mb-4">Your cart is empty</h1>
        <p className="text-warm-500 mb-8 max-w-md mx-auto">
          Looks like you haven&apos;t added any of our delicious sweets to your cart yet.
        </p>
        <Link href="/menu" className="btn btn-primary btn-lg shadow-brand">
          Browse Sweets
        </Link>
      </div>
    )
  }

  return (
    <div className="container-main section-padding page-enter">
      <h1 className="section-title mb-8">Your Cart</h1>

      {isClosed && (
        <div className="mb-8 p-4 bg-red-50/80 border border-red-100 rounded-xl text-red-800 flex gap-3 animate-slide-up">
          <span className="text-xl">⚠️</span>
          <div>
            <p className="font-semibold text-[0.9375rem] mb-1">The shop is currently closed.</p>
            <p className="text-sm opacity-90">
              {settings?.closure_message || 'We are not accepting orders at this moment. Please check back later.'}
            </p>
          </div>
        </div>
      )}

      {hasUnpriced && !isClosed && (
        <div className="mb-8 p-4 bg-saffron-50/80 border border-saffron-200 rounded-xl text-warm-900 flex gap-3 animate-slide-up">
          <span className="text-xl">ℹ️</span>
          <div>
            <p className="font-semibold text-[0.9375rem] mb-1">Pricing Unavailable</p>
            <p className="text-sm opacity-90">
              Some items in your cart do not have a confirmed price yet. Checkout is temporarily disabled until all prices are updated by the store.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Cart Items List */}
        <div className="lg:col-span-8">
          <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden animate-slide-up delay-100">
            <div className="hidden sm:grid grid-cols-12 gap-6 p-4 border-b border-border bg-cream-50 text-[0.6875rem] font-bold text-warm-500 uppercase tracking-widest px-6">
              <div className="col-span-6">Product</div>
              <div className="col-span-3 text-center">Quantity</div>
              <div className="col-span-3 text-right">Total</div>
            </div>

            <ul className="divide-y divide-border">
              {items.map((item) => {
                const isPlaceholder = item.image_url?.includes('/images/sweets/')
                const isUnpriced = item.unit_price === null
                return (
                  <li key={item.product_id} className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-center">
                    {/* Product Info */}
                    <div className="col-span-1 sm:col-span-6 flex items-center gap-4">
                      <Link href={`/product/${item.slug}`} className="relative h-20 w-20 rounded-lg overflow-hidden flex-shrink-0 bg-cream-100 border border-border group block">
                        {item.image_url ? (
                          <Image
                            src={item.image_url}
                            alt={item.product_name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            sizes="80px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-warm-300">
                            <ShoppingBag size={24} />
                          </div>
                        )}
                        {isPlaceholder && (
                          <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[8px] font-bold uppercase text-center py-0.5 backdrop-blur-sm">
                            Placeholder
                          </div>
                        )}
                      </Link>
                      
                      <div className="flex flex-col min-w-0">
                        <Link href={`/product/${item.slug}`} className="font-medium text-warm-900 hover:text-brand transition-colors truncate">
                          {item.product_name}
                        </Link>
                        <span className="text-sm text-warm-500 mt-1">
                          {isUnpriced ? 'Price on Request' : `${formatPrice(item.unit_price!)} / ${item.unit}`}
                        </span>
                        
                        {/* Mobile Remove Button */}
                        <button
                          onClick={() => removeItem(item.product_id)}
                          className="sm:hidden text-xs text-red-500 flex items-center gap-1 mt-2 hover:text-red-700 font-medium w-fit p-1 -ml-1 rounded"
                        >
                          <Trash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>

                    {/* Quantity & Total (Mobile Layout) */}
                    <div className="col-span-1 sm:hidden flex items-center justify-between border-t border-border/50 pt-4 mt-2">
                      <div className="flex items-center border border-border rounded-md bg-white h-9">
                        <button
                          type="button"
                          className="px-3 text-warm-500 hover:text-brand transition-colors h-full flex items-center"
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-medium text-warm-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="px-3 text-warm-500 hover:text-brand transition-colors h-full flex items-center"
                          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <div className="font-semibold text-warm-900 text-right">
                        {isUnpriced ? 'TBD' : formatPrice(item.unit_price! * item.quantity)}
                      </div>
                    </div>

                    {/* Quantity (Desktop Layout) */}
                    <div className="hidden sm:flex col-span-3 flex-col items-center justify-center gap-2">
                      <div className="flex items-center border border-border rounded-md bg-white h-9">
                        <button
                          type="button"
                          className="px-3 text-warm-500 hover:text-brand transition-colors h-full flex items-center"
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-10 text-center text-sm font-medium text-warm-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="px-3 text-warm-500 hover:text-brand transition-colors h-full flex items-center"
                          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.product_id)}
                        className="text-[11px] text-warm-400 hover:text-red-500 flex items-center gap-1 transition-colors uppercase tracking-wider font-semibold"
                      >
                        Remove
                      </button>
                    </div>

                    {/* Total (Desktop Layout) */}
                    <div className="hidden sm:block col-span-3 text-right font-medium text-warm-900">
                      {isUnpriced ? 'TBD' : formatPrice(item.unit_price! * item.quantity)}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
          
          <div className="mt-6">
            <Link href="/menu" className="inline-flex items-center gap-2 text-brand hover:text-brand-dark transition-colors font-medium text-sm p-2 -ml-2 rounded-md hover:bg-saffron-50">
              <ArrowLeft size={16} />
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4">
          <div className="bg-surface rounded-2xl border border-border shadow-sm p-6 lg:p-8 sticky top-24 animate-slide-up delay-200">
            <h2 className="text-xl font-bold font-display text-warm-900 mb-6 pb-4 border-b border-border">Order Summary</h2>
            
            <div className="space-y-4 text-[0.9375rem] text-warm-600 mb-6">
              <div className="flex justify-between items-center">
                <span>Subtotal ({getItemCount()} items)</span>
                <span className="font-medium text-warm-900">{hasUnpriced ? 'Price on Request' : formatPrice(getTotal())}</span>
              </div>
              {settings?.delivery_enabled && (
                <div className="flex justify-between items-center">
                  <span>Delivery Fee</span>
                  <span className="italic text-warm-400">Calculated at checkout</span>
                </div>
              )}
            </div>
            
            <div className="border-t border-border border-dashed my-6" />
            
            <div className="flex justify-between items-end mb-8">
              <span className="text-base font-semibold text-warm-900">Estimated Total</span>
              <span className="text-2xl font-bold text-brand leading-none">{hasUnpriced ? 'Price on Request' : formatPrice(getTotal())}</span>
            </div>
            
            <button
              onClick={() => router.push('/checkout')}
              disabled={isClosed || hasUnpriced}
              className="btn btn-primary w-full h-14 text-base shadow-brand flex justify-between px-6 group rounded-xl"
            >
              <span className="font-bold">Proceed to Checkout</span>
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
            
            {isClosed ? (
              <div className="mt-4 p-3 bg-red-50/50 rounded-lg text-center">
                <p className="text-[0.8125rem] text-red-600 font-medium">Checkout is disabled while the shop is closed.</p>
              </div>
            ) : hasUnpriced ? (
              <div className="mt-4 p-3 bg-saffron-50/50 rounded-lg text-center">
                <p className="text-[0.8125rem] text-warm-800 font-medium">Checkout disabled: pending confirmed prices.</p>
              </div>
            ) : null}
            
            <p className="text-[0.75rem] text-warm-400 text-center mt-6">
              Taxes and delivery fee (if applicable) will be calculated at checkout.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
