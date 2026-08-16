/**
 * @file Badge.tsx
 * @description Badge and order status badge components for Chamanlal Raskadam Bhandar.
 *
 * Maps directly to the `.badge`, `.badge-*`, and `.status-*` CSS classes
 * defined in globals.css. Includes a specialized `OrderStatusBadge` sub-component
 * that auto-resolves the correct badge style from an `OrderStatus` value.
 */

import React from 'react'
import { cn } from '@/lib/utils'
import { getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils'
import type { OrderStatus } from '@/types'

// ----------------------------------------------------------
// Badge variant map
// ----------------------------------------------------------

const BADGE_VARIANT_CLASSES = {
  brand: 'badge-brand',
  success: 'badge-success',
  warning: 'badge-warning',
  error: 'badge-error',
  neutral: 'badge-neutral',
  info: 'badge-info',
} as const

export type BadgeVariant = keyof typeof BADGE_VARIANT_CLASSES

// ----------------------------------------------------------
// BadgeProps
// ----------------------------------------------------------

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Visual style of the badge. */
  variant?: BadgeVariant
  /** Optional leading icon / element rendered inside the badge. */
  icon?: React.ReactNode
}

/**
 * Badge — small status/category pill using the global `.badge` CSS system.
 *
 * @example
 * <Badge variant="success">Available</Badge>
 * <Badge variant="error" icon={<XCircle size={10} />}>Out of Stock</Badge>
 */
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  function Badge({ variant = 'neutral', icon, className, children, ...rest }, ref) {
    return (
      <span
        ref={ref}
        className={cn('badge', BADGE_VARIANT_CLASSES[variant], className)}
        {...rest}
      >
        {icon && <span aria-hidden="true" className="flex-shrink-0">{icon}</span>}
        {children}
      </span>
    )
  },
)

Badge.displayName = 'Badge'

// ----------------------------------------------------------
// OrderStatusBadge
// ----------------------------------------------------------

export interface OrderStatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** The order status value from the `OrderStatus` type. */
  status: OrderStatus
}

/**
 * OrderStatusBadge — renders an order status using the `.badge` base class
 * combined with the auto-resolved `.status-*` class from `getOrderStatusColor()`.
 *
 * @example
 * <OrderStatusBadge status="preparing" />
 * <OrderStatusBadge status="completed" />
 */
export const OrderStatusBadge = React.forwardRef<HTMLSpanElement, OrderStatusBadgeProps>(
  function OrderStatusBadge({ status, className, ...rest }, ref) {
    return (
      <span
        ref={ref}
        className={cn('badge', getOrderStatusColor(status), className)}
        {...rest}
      >
        {getOrderStatusLabel(status)}
      </span>
    )
  },
)

OrderStatusBadge.displayName = 'OrderStatusBadge'

export default Badge
