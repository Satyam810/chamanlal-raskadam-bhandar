/**
 * @file LoadingSkeleton.tsx
 * @description Skeleton loading state components for Chamanlal Raskadam Bhandar.
 *
 * Uses the `.skeleton` CSS class from globals.css which animates a shimmer
 * gradient. Three preset compositions are exported:
 *   - `ProductCardSkeleton` — matches the ProductCard layout
 *   - `OrderRowSkeleton`    — matches a table row in order lists
 *   - `PageSkeleton`        — full page loading placeholder
 */

import React from 'react'
import { cn } from '@/lib/utils'

// ----------------------------------------------------------
// Base Skeleton block
// ----------------------------------------------------------

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Tailwind / custom className for sizing the block. */
  className?: string
}

/**
 * Skeleton — a single animated shimmer block.
 * Compose multiples to match any layout.
 */
export function Skeleton({ className, ...rest }: SkeletonProps) {
  return <div aria-hidden="true" className={cn('skeleton', className)} {...rest} />
}

// ----------------------------------------------------------
// ProductCardSkeleton
// ----------------------------------------------------------

/**
 * ProductCardSkeleton — mirrors the ProductCard grid card layout.
 * Render this inside the same grid as real ProductCards while data loads.
 */
export function ProductCardSkeleton() {
  return (
    <div
      className="card"
      aria-label="Loading product"
      aria-busy="true"
      style={{ overflow: 'hidden' }}
    >
      {/* Image area */}
      <Skeleton className="w-full" style={{ aspectRatio: '4 / 3' }} />

      {/* Content area */}
      <div className="p-4 flex flex-col gap-3">
        {/* Category pill */}
        <Skeleton className="h-4 w-20 rounded-full" />

        {/* Product name */}
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
        </div>

        {/* Price + unit row */}
        <div className="flex items-center justify-between gap-2 mt-1">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-4 w-12" />
        </div>

        {/* Add to cart button */}
        <Skeleton className="h-10 w-full mt-1" />
      </div>
    </div>
  )
}

// ----------------------------------------------------------
// OrderRowSkeleton
// ----------------------------------------------------------

/** Number of table columns to fill in each row. */
const ORDER_COL_WIDTHS = ['w-24', 'w-32', 'w-28', 'w-20', 'w-24', 'w-16'] as const

/**
 * OrderRowSkeleton — a `<tr>` shimmer row that matches the admin orders table.
 * Render multiple inside a `<tbody>` to pad loading state.
 *
 * @example
 * <tbody>
 *   {Array.from({ length: 5 }).map((_, i) => <OrderRowSkeleton key={i} />)}
 * </tbody>
 */
export function OrderRowSkeleton() {
  return (
    <tr aria-label="Loading order" aria-busy="true">
      {ORDER_COL_WIDTHS.map((w, i) => (
        <td key={i}>
          <Skeleton className={cn('h-4', w)} />
        </td>
      ))}
    </tr>
  )
}

// ----------------------------------------------------------
// PageSkeleton
// ----------------------------------------------------------

/**
 * PageSkeleton — a full-page loading placeholder.
 * Used as a Suspense or route-level fallback for slow page loads.
 */
export function PageSkeleton() {
  return (
    <div
      className="container-main section-padding"
      aria-label="Page loading"
      aria-busy="true"
    >
      {/* Hero area */}
      <div className="flex flex-col gap-4 mb-12">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-72 md:w-96" style={{ borderRadius: 'var(--radius-md)' }} />
        <Skeleton className="h-5 w-full max-w-lg" />
        <Skeleton className="h-5 w-4/5 max-w-md" />
        <div className="flex gap-3 mt-2">
          <Skeleton className="h-11 w-36" />
          <Skeleton className="h-11 w-28" />
        </div>
      </div>

      {/* Product grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}

export default Skeleton
