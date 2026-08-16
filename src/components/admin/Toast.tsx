'use client'

import { useState, useCallback } from 'react'
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react'

// ----------------------------------------------------------
// Toast types
// ----------------------------------------------------------

export type ToastType = 'success' | 'error' | 'info'

export interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
}

// ----------------------------------------------------------
// useToast hook
// ----------------------------------------------------------

let toastIdCounter = 0

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = `toast-${++toastIdCounter}`
    setToasts((prev) => [...prev, { id, type, title, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = {
    success: (title: string, message?: string) => addToast('success', title, message),
    error: (title: string, message?: string) => addToast('error', title, message),
    info: (title: string, message?: string) => addToast('info', title, message),
  }

  return { toasts, toast, removeToast }
}

// ----------------------------------------------------------
// ToastViewport component
// ----------------------------------------------------------

interface ToastViewportProps {
  toasts: Toast[]
  onRemove: (id: string) => void
}

export function ToastViewport({ toasts, onRemove }: ToastViewportProps) {
  if (toasts.length === 0) return null

  return (
    <div className="toast-viewport">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  )
}

// ----------------------------------------------------------
// ToastItem component
// ----------------------------------------------------------

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const iconMap: Record<ToastType, React.ElementType> = {
    success: CheckCircle2,
    error: AlertCircle,
    info: Info,
  }

  const colorMap: Record<ToastType, { bg: string; border: string; icon: string }> = {
    success: {
      bg: 'hsl(142, 72%, 97%)',
      border: 'hsl(142, 60%, 80%)',
      icon: 'hsl(142, 60%, 28%)',
    },
    error: {
      bg: 'hsl(0, 80%, 97%)',
      border: 'hsl(0, 72%, 80%)',
      icon: 'hsl(0, 72%, 40%)',
    },
    info: {
      bg: 'hsl(210, 90%, 97%)',
      border: 'hsl(210, 80%, 80%)',
      icon: 'hsl(210, 80%, 30%)',
    },
  }

  const Icon = iconMap[toast.type]
  const colors = colorMap[toast.type]

  return (
    <div
      className="page-enter"
      style={{
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: 'var(--radius-md)',
        padding: '0.875rem 1rem',
        boxShadow: 'var(--shadow-lg)',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
      }}
    >
      <Icon size={18} style={{ color: colors.icon, flexShrink: 0, marginTop: 1 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-warm-dark)' }}>
          {toast.title}
        </div>
        {toast.message && (
          <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
            {toast.message}
          </div>
        )}
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        style={{
          background: 'none',
          border: 'none',
          padding: 2,
          cursor: 'pointer',
          color: 'var(--color-text-muted)',
          flexShrink: 0,
        }}
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  )
}
