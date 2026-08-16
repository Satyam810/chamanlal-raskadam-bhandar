/**
 * @file Button.tsx
 * @description Polymorphic button component for Chamanlal Raskadam Bhandar.
 *
 * Supports rendering as a `<button>` or an `<a>` element via the `as` prop.
 * Variants and sizes map directly to the CSS class system defined in globals.css.
 */

import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

// ----------------------------------------------------------
// CVA Variant Config
// ----------------------------------------------------------

const buttonVariants = cva('btn', {
  variants: {
    variant: {
      primary: 'btn-primary',
      secondary: 'btn-secondary',
      ghost: 'btn-ghost',
      danger: 'btn-danger',
    },
    size: {
      sm: 'btn-sm',
      md: '',
      lg: 'btn-lg',
      icon: 'btn-icon',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
  },
})

// ----------------------------------------------------------
// Spinner (inline, theme-aware)
// ----------------------------------------------------------

function Spinner({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn('animate-spin', className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      style={{ width: '1em', height: '1em' }}
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  )
}

// ----------------------------------------------------------
// Polymorphic helpers
// ----------------------------------------------------------

type AsProp<C extends React.ElementType> = {
  as?: C
}

type PropsToOmit<C extends React.ElementType, P> = keyof (AsProp<C> & P)

type PolymorphicComponentProp<
  C extends React.ElementType,
  Props = object,
> = React.PropsWithChildren<Props & AsProp<C>> &
  Omit<React.ComponentPropsWithoutRef<C>, PropsToOmit<C, Props>>

type PolymorphicComponentPropWithRef<
  C extends React.ElementType,
  Props = object,
> = PolymorphicComponentProp<C, Props> & { ref?: PolymorphicRef<C> }

type PolymorphicRef<C extends React.ElementType> =
  React.ComponentPropsWithRef<C>['ref']

// ----------------------------------------------------------
// ButtonProps
// ----------------------------------------------------------

type ButtonOwnProps = VariantProps<typeof buttonVariants> & {
  /** Shows a spinner and prevents interaction while true. */
  isLoading?: boolean
  /** Accessible label shown visually next to spinner during load. */
  loadingText?: string
}

export type ButtonProps<C extends React.ElementType = 'button'> =
  PolymorphicComponentPropWithRef<C, ButtonOwnProps>

// ----------------------------------------------------------
// Component (with forwardRef via inner cast)
// ----------------------------------------------------------

type ButtonComponent = <C extends React.ElementType = 'button'>(
  props: ButtonProps<C>,
) => React.ReactElement | null

/**
 * Polymorphic Button — renders as `<button>` by default, or any element/component
 * via the `as` prop (e.g. `as="a"` for link-styled buttons).
 *
 * @example
 * <Button variant="primary" size="lg">Order Now</Button>
 * <Button as="a" href="/menu" variant="secondary">View Menu</Button>
 * <Button isLoading loadingText="Placing order...">Submit</Button>
 */
const Button: ButtonComponent = React.forwardRef((props: any, ref: any) => {
  const {
    as,
    variant,
    size,
    isLoading = false,
    loadingText,
    disabled,
    className,
    children,
    ...rest
  } = props

  const Tag = (as ?? 'button') as React.ElementType
  const isDisabled = disabled || isLoading

  return (
    <Tag
      ref={ref}
      disabled={Tag === 'button' ? isDisabled : undefined}
      aria-disabled={isDisabled ? true : undefined}
      aria-busy={isLoading ? true : undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...rest}
    >
      {isLoading && <Spinner />}
      {isLoading && loadingText ? loadingText : children}
    </Tag>
  )
}) as ButtonComponent

export { Button, buttonVariants }
export default Button
