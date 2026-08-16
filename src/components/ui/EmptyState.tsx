/**
 * @file EmptyState.tsx
 * @description Generic empty state component for Chamanlal Raskadam Bhandar.
 *
 * Renders a centered, vertically stacked layout with an icon, title,
 * description, and an optional action button. Designed to be placed inside
 * any container — table bodies, product grids, search result areas, etc.
 */

import React from 'react'
import { cn } from '@/lib/utils'

// ----------------------------------------------------------
// EmptyStateAction
// ----------------------------------------------------------

export interface EmptyStateAction {
  /** Button label text. */
  label: string
  /** Click handler for the action button. */
  onClick?: () => void
  /** If provided, renders the button as a plain `<a>` tag. */
  href?: string
  /** Visual variant of the action button. Defaults to 'primary'. */
  variant?: 'primary' | 'secondary' | 'ghost'
}

// ----------------------------------------------------------
// EmptyStateProps
// ----------------------------------------------------------

export interface EmptyStateProps {
  /** Large icon or illustration rendered above the title. */
  icon?: React.ReactNode
  /** Short, direct title — e.g. "No products found". */
  title: string
  /** Supportive sentence giving the user context or next steps. */
  description?: string
  /** Optional call-to-action button below the description. */
  action?: EmptyStateAction
  /** Additional className on the root wrapper. */
  className?: string
}

// ----------------------------------------------------------
// Variant class map (mirrors Button CVA, without the dep)
// ----------------------------------------------------------

const ACTION_CLASSES: Record<NonNullable<EmptyStateAction['variant']>, string> = {
  primary: 'btn btn-primary',
  secondary: 'btn btn-secondary',
  ghost: 'btn btn-ghost',
}

/**
 * EmptyState — friendly zero-result or zero-data placeholder.
 *
 * @example
 * // Basic usage inside a product grid
 * <EmptyState
 *   icon={<SearchX size={40} />}
 *   title="No sweets found"
 *   description="Try adjusting your filters or search query."
 *   action={{ label: 'Clear filters', onClick: clearFilters }}
 * />
 *
 * // Inside an order list
 * <EmptyState
 *   icon={<ShoppingBag size={40} />}
 *   title="No orders yet"
 *   description="When customers place orders, they will appear here."
 * />
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const actionClass = ACTION_CLASSES[action?.variant ?? 'primary']

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center',
        'px-6 py-16 gap-4',
        className,
      )}
    >
      {/* Icon / Illustration */}
      {icon && (
        <div
          className="flex items-center justify-center rounded-full mb-2"
          style={{
            width: '80px',
            height: '80px',
            backgroundColor: 'var(--color-saffron-50)',
            color: 'var(--color-brand)',
          }}
          aria-hidden="true"
        >
          {icon}
        </div>
      )}

      {/* Text content */}
      <div className="flex flex-col gap-2" style={{ maxWidth: '40ch' }}>
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.25rem',
            color: 'var(--color-warm-dark)',
            lineHeight: 1.3,
          }}
        >
          {title}
        </h3>

        {description && (
          <p
            style={{
              fontSize: '0.9375rem',
              color: 'var(--color-text-muted)',
              lineHeight: 1.6,
            }}
          >
            {description}
          </p>
        )}
      </div>

      {/* Action */}
      {action && (
        <div className="mt-2">
          {action.href ? (
            <a href={action.href} className={actionClass}>
              {action.label}
            </a>
          ) : (
            <button type="button" onClick={action.onClick} className={actionClass}>
              {action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default EmptyState
