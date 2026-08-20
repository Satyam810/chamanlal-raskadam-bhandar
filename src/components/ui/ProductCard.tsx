'use client'

/**
 * @file ProductCard.tsx
 * @description Product card component for Chamanlal Raskadam Bhandar.
 *
 * Displays a product with image, name, category, price, unit, availability
 * badge, and an "Add to cart" action with inline quantity stepper when the
 * item is already in the cart. Uses the global `.card .card-hover` CSS system.
 *
 * @requires 'use client' — uses Zustand cart store and React state.
 */

import React, { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Plus, Minus, ImageOff } from 'lucide-react'
import { cn, formatPrice } from '@/lib/utils'
import { useCartStore } from '@/store/cart'
import { Badge } from '@/components/ui/Badge'
import type { Product } from '@/types'

// ----------------------------------------------------------
// Helper — is this image a local placeholder?
// ----------------------------------------------------------

/**
 * Returns true when the image URL is served from the local `/images/sweets/`
 * directory, indicating it is a development placeholder (not a real product photo).
 */
function isPlaceholderImage(url: string | null | undefined): boolean {
  if (!url) return false
  return url.includes('/images/sweets/')
}

// ----------------------------------------------------------
// QuantityStepper (inline cart quantity control)
// ----------------------------------------------------------

interface QuantityStepperProps {
  quantity: number
  onIncrement: (e: React.MouseEvent) => void
  onDecrement: (e: React.MouseEvent) => void
  productName: string
}

function QuantityStepper({
  quantity,
  onIncrement,
  onDecrement,
  productName,
}: QuantityStepperProps) {
  return (
    <div
      className="flex items-center"
      style={{
        border: '1.5px solid var(--color-brand)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
      }}
    >
      <button
        type="button"
        onClick={onDecrement}
        aria-label={`Remove one ${productName} from cart`}
        className="btn btn-ghost"
        style={{
          borderRadius: 0,
          color: 'var(--color-brand)',
          minWidth: '44px',
          minHeight: '44px',
          padding: 0,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Minus size={16} aria-hidden="true" />
      </button>

      <span
        style={{
          minWidth: '2.5rem',
          textAlign: 'center',
          fontWeight: 600,
          fontSize: '0.9375rem',
          color: 'var(--color-brand)',
          padding: '0 0.25rem',
        }}
        aria-live="polite"
        aria-atomic="true"
      >
        {quantity}
      </span>

      <button
        type="button"
        onClick={onIncrement}
        aria-label={`Add another ${productName} to cart`}
        className="btn btn-ghost"
        style={{
          borderRadius: 0,
          color: 'var(--color-brand)',
          minWidth: '44px',
          minHeight: '44px',
          padding: 0,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

// ----------------------------------------------------------
// ProductCard
// ----------------------------------------------------------

export interface ProductCardProps {
  /** The product to display. Expects optional `category` and `primary_image` joins. */
  product: Product
  /** Additional className on the card root element. */
  className?: string
}

/**
 * ProductCard — displays a product in a grid/list layout with cart integration.
 *
 * - Shows a placeholder notice overlay when the image URL contains `/images/sweets/`
 * - Shows "Price on request" when `product.price` is null
 * - Shows unavailability badge / overlay when `product.is_available` is false
 * - Renders a quantity stepper when the product is already in the cart
 * - Renders a disabled button when the product has no price set
 *
 * @example
 * <ProductCard product={product} />
 */
export function ProductCard({ product, className }: ProductCardProps) {
  const { addItem, updateQuantity, getItem } = useCartStore()
  const [imageError, setImageError] = useState(false)

  const [mounted, setMounted] = useState(false)

  // Avoid hydration mismatch by waiting for client mount before reading persisted cart
  React.useEffect(() => {
    setMounted(true)
  }, [])

  const cartItem = getItem(product.id)
  const cartQuantity = mounted ? (cartItem?.quantity ?? 0) : 0

  // Prefer primary_image join, fall back to searching images array
  const primaryImage =
    product.primary_image ??
    product.images?.find((img) => img.is_primary) ??
    product.images?.[0] ??
    null

  const imageUrl = primaryImage?.url ?? null
  const imageAlt = primaryImage?.alt_text ?? product.name
  const showFallback = !imageUrl || imageError

  // ----------------------------------------------------------
  // Cart handlers
  // ----------------------------------------------------------

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    addItem({
      product_id: product.id,
      product_name: product.name,
      unit_price: product.price,
      quantity: 1,
      unit: product.unit,
      image_url: imageUrl,
      slug: product.slug,
    })
  }

  function handleIncrement(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (cartQuantity === 0) {
      addItem({
        product_id: product.id,
        product_name: product.name,
        unit_price: product.price,
        quantity: 1,
        unit: product.unit,
        image_url: imageUrl,
        slug: product.slug,
      })
    } else {
      updateQuantity(product.id, cartQuantity + 1)
    }
  }

  function handleDecrement(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    updateQuantity(product.id, cartQuantity - 1)
  }

  const canAddToCart = product.is_available && product.price !== null

  return (
    <Link
      href={`/product/${product.slug}`}
      className={cn('card card-hover flex flex-col h-full', className)}
      style={{ textDecoration: 'none' }}
      aria-label={product.name}
    >
      {/* ── Image ───────────────────────────────────────────── */}
      <div
        className="relative w-full overflow-hidden"
        style={{
          aspectRatio: '4 / 3',
          backgroundColor: 'var(--color-cream-100)',
          flexShrink: 0,
        }}
      >
        {showFallback ? (
          /* Fallback when no image is available */
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2"
            aria-hidden="true"
            style={{ color: 'var(--color-warm-300)' }}
          >
            <ImageOff size={32} />
            <span style={{ fontSize: '0.75rem', color: 'var(--color-warm-400)' }}>
              No image
            </span>
          </div>
        ) : (
          <Image
            src={imageUrl!}
            alt={imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover"
            style={{ transition: 'transform var(--transition-slow)' }}
            onError={() => setImageError(true)}
          />
        )}

        {/* Top-left badge strip (Featured / Unavailable) */}
        <div
          className="absolute flex flex-col gap-1.5"
          style={{ top: '0.75rem', left: '0.75rem' }}
        >
          {product.is_featured && (
            <Badge variant="brand">Featured</Badge>
          )}
          {!product.is_available && (
            <Badge variant="error">Unavailable</Badge>
          )}
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 p-4 pb-5">
        {/* Category */}
        {product.category && (
          <Badge variant="neutral" className="self-start mb-2">
            {product.category.name}
          </Badge>
        )}

        {/* Product name */}
        <h3
          className="truncate-2"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.0625rem',
            lineHeight: 1.3,
            color: 'var(--color-warm-dark)',
          }}
        >
          {product.name}
        </h3>

        {/* Price + unit row */}
        <div
          className="flex items-baseline justify-between gap-2 mt-auto pt-3"
        >
          {product.price !== null ? (
            <>
              <span
                style={{
                  fontWeight: 700,
                  fontSize: '1.0625rem',
                  color: 'var(--color-warm-dark)',
                }}
              >
                {formatPrice(product.price)}
              </span>
              <span
                style={{
                  fontSize: '0.8125rem',
                  color: 'var(--color-text-muted)',
                }}
              >
                / {product.unit}
              </span>
            </>
          ) : (
            <span
              style={{
                fontSize: '0.875rem',
                color: 'var(--color-text-muted)',
                fontStyle: 'italic',
              }}
            >
              Price on request
            </span>
          )}
        </div>

        {/* Add to cart / quantity stepper */}
        <div className="mt-3">
          {!canAddToCart ? (
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="btn btn-secondary w-full"
              onClick={(e) => { e.preventDefault(); e.stopPropagation() }}
              style={{ opacity: 0.5, cursor: 'not-allowed', pointerEvents: 'none' }}
            >
              {product.price === null ? 'Price on Request' : 'Unavailable'}
            </button>
          ) : cartQuantity > 0 ? (
            <div className="flex items-center justify-between gap-2">
              <QuantityStepper
                quantity={cartQuantity}
                onIncrement={handleIncrement}
                onDecrement={handleDecrement}
                productName={product.name}
              />
              <span
                style={{
                  fontSize: '0.8125rem',
                  color: 'var(--color-brand)',
                  fontWeight: 500,
                }}
              >
                in cart
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              className="btn btn-primary w-full"
              aria-label={`Add ${product.name} to cart`}
            >
              <ShoppingCart size={15} aria-hidden="true" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </Link>
  )
}

export default ProductCard
