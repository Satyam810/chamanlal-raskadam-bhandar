'use client'

/**
 * @file Toast.tsx
 * @description Toast notification system for Chamanlal Raskadam Bhandar.
 *
 * Built on @radix-ui/react-toast. Provides:
 *   - `ToastProvider` — wraps the app (place in root layout)
 *   - `useToast`      — hook to imperatively fire toasts
 *
 * Toast types: 'success' | 'error' | 'info'
 * Auto-dismiss after 4 seconds (configurable per call).
 *
 * @example
 * // In layout.tsx
 * <ToastProvider>
 *   {children}
 * </ToastProvider>
 *
 * // In any client component
 * const { toast } = useToast()
 * toast({ type: 'success', title: 'Order placed!', description: 'We got your order.' })
 */

import React, { createContext, useContext, useCallback, useState } from 'react'
import * as RadixToast from '@radix-ui/react-toast'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

// ----------------------------------------------------------
// Toast data types
// ----------------------------------------------------------

export type ToastType = 'success' | 'error' | 'info'

export interface ToastData {
  id: string
  type: ToastType
  title: string
  description?: string
  /** Duration in ms before auto-dismiss. Defaults to 4000. */
  duration?: number
}

/** The options passed to the `toast()` call — id is auto-generated. */
export type ToastOptions = Omit<ToastData, 'id'>

// ----------------------------------------------------------
// Visual config per type
// ----------------------------------------------------------

interface ToastTypeConfig {
  icon: React.ReactNode
  containerStyle: React.CSSProperties
  iconColor: string
}

const TYPE_CONFIG: Record<ToastType, ToastTypeConfig> = {
  success: {
    icon: <CheckCircle2 size={18} aria-hidden="true" />,
    containerStyle: {
      borderLeft: '3px solid hsl(142, 60%, 40%)',
    },
    iconColor: 'hsl(142, 60%, 36%)',
  },
  error: {
    icon: <XCircle size={18} aria-hidden="true" />,
    containerStyle: {
      borderLeft: '3px solid hsl(0, 72%, 51%)',
    },
    iconColor: 'hsl(0, 72%, 46%)',
  },
  info: {
    icon: <Info size={18} aria-hidden="true" />,
    containerStyle: {
      borderLeft: '3px solid hsl(210, 80%, 48%)',
    },
    iconColor: 'hsl(210, 80%, 40%)',
  },
}

// ----------------------------------------------------------
// Toast context
// ----------------------------------------------------------

interface ToastContextValue {
  /** Fire a new toast notification. */
  toast: (options: ToastOptions) => void
  /** Programmatically dismiss a toast by id. */
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

// ----------------------------------------------------------
// ToastProvider
// ----------------------------------------------------------

export interface ToastProviderProps {
  children: React.ReactNode
  /** Tailwind/custom className for the viewport container. */
  viewportClassName?: string
}

/**
 * ToastProvider — wraps the application and manages toast state.
 * Place this near the root of the component tree (e.g. in `layout.tsx`).
 */
export function ToastProvider({ children, viewportClassName }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastData[]>([])

  const toast = useCallback((options: ToastOptions) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((prev) => [...prev, { ...options, id }])
  }, [])

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      <RadixToast.Provider swipeDirection="right">
        {children}

        {/* Render each toast */}
        {toasts.map((t) => (
          <ToastItem key={t.id} data={t} onDismiss={() => dismiss(t.id)} />
        ))}

        {/* Viewport — the fixed container where toasts appear */}
        <RadixToast.Viewport
          className={cn('toast-viewport', viewportClassName)}
          aria-label="Notifications"
        />
      </RadixToast.Provider>
    </ToastContext.Provider>
  )
}

// ----------------------------------------------------------
// ToastItem (individual toast)
// ----------------------------------------------------------

interface ToastItemProps {
  data: ToastData
  onDismiss: () => void
}

function ToastItem({ data, onDismiss }: ToastItemProps) {
  const config = TYPE_CONFIG[data.type]

  return (
    <RadixToast.Root
      duration={data.duration ?? 4000}
      onOpenChange={(open) => {
        if (!open) onDismiss()
      }}
      style={{
        backgroundColor: 'var(--color-surface)',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--color-border)',
        padding: '0.875rem 1rem',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
        position: 'relative',
        overflow: 'hidden',
        ...config.containerStyle,
      }}
      // Radix handles enter/exit animations via data-state
      className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=open]:slide-in-from-bottom-full data-[state=closed]:slide-out-to-right-full"
    >
      {/* Icon */}
      <span
        style={{ color: config.iconColor, flexShrink: 0, marginTop: '1px' }}
        aria-hidden="true"
      >
        {config.icon}
      </span>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <RadixToast.Title
          style={{
            fontWeight: 600,
            fontSize: '0.9375rem',
            color: 'var(--color-warm-dark)',
            lineHeight: 1.3,
          }}
        >
          {data.title}
        </RadixToast.Title>

        {data.description && (
          <RadixToast.Description
            style={{
              fontSize: '0.875rem',
              color: 'var(--color-text-muted)',
              marginTop: '0.25rem',
              lineHeight: 1.5,
            }}
          >
            {data.description}
          </RadixToast.Description>
        )}
      </div>

      {/* Close button */}
      <RadixToast.Close
        aria-label="Dismiss notification"
        style={{
          flexShrink: 0,
          color: 'var(--color-warm-400)',
          cursor: 'pointer',
          background: 'none',
          border: 'none',
          padding: '0.125rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 'var(--radius-sm)',
          transition: 'color var(--transition-fast)',
        }}
        onClick={onDismiss}
      >
        <X size={14} aria-hidden="true" />
      </RadixToast.Close>
    </RadixToast.Root>
  )
}

// ----------------------------------------------------------
// useToast hook
// ----------------------------------------------------------

/**
 * useToast — returns `toast` and `dismiss` functions for the current context.
 *
 * Must be used inside a `<ToastProvider>` ancestor.
 *
 * @example
 * const { toast } = useToast()
 * toast({ type: 'success', title: 'Item added to cart!' })
 * toast({ type: 'error', title: 'Something went wrong', description: err.message })
 */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a <ToastProvider>')
  }
  return ctx
}

export default ToastProvider
