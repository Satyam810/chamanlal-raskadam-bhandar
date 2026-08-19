'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { ArrowLeft, CheckCircle2, Clock, PackageCheck, XCircle, AlertTriangle, User, Phone, Mail, MapPin, CreditCard, StickyNote, Calendar } from 'lucide-react'
import { formatPrice, formatDateTime, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils'
import { useToast, ToastViewport } from '@/components/admin/Toast'
import type { Order, OrderStatus } from '@/types'
import { notFound } from 'next/navigation'
import { getAdminOrderById, updateAdminOrderStatusAction } from '@/lib/supabase/admin-actions'

// ----------------------------------------------------------
// Status action config
// ----------------------------------------------------------

interface StatusAction {
  label: string
  nextStatus: OrderStatus
  icon: React.ElementType
  style: React.CSSProperties
}

function getStatusActions(current: OrderStatus): StatusAction[] {
  const map: Partial<Record<OrderStatus, StatusAction[]>> = {
    new: [
      {
        label: 'Accept Order',
        nextStatus: 'preparing',
        icon: Clock,
        style: { background: 'hsl(30, 90%, 92%)', color: 'hsl(30, 90%, 28%)', border: 'none' },
      },
    ],
    confirmed: [
      {
        label: 'Mark Ready',
        nextStatus: 'ready',
        icon: PackageCheck,
        style: { background: 'hsl(280, 72%, 93%)', color: 'hsl(280, 60%, 32%)', border: 'none' },
      },
    ],
    preparing: [
      {
        label: 'Mark Ready',
        nextStatus: 'ready',
        icon: PackageCheck,
        style: { background: 'hsl(280, 72%, 93%)', color: 'hsl(280, 60%, 32%)', border: 'none' },
      },
    ],
    ready: [
      {
        label: 'Hand Over & Complete',
        nextStatus: 'completed',
        icon: CheckCircle2,
        style: { background: 'hsl(142, 72%, 92%)', color: 'hsl(142, 60%, 26%)', border: 'none' },
      },
    ],
  }
  return map[current] ?? []
}

// ----------------------------------------------------------
// Detail row helper
// ----------------------------------------------------------

function DetailRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3" style={{ padding: '0.625rem 0' }}>
      <Icon size={15} style={{ color: 'var(--color-text-muted)', flexShrink: 0, marginTop: 2 }} />
      <div>
        <div style={{ fontSize: '0.6875rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-text-muted)', marginBottom: 2 }}>
          {label}
        </div>
        <div style={{ fontSize: '0.9375rem', color: 'var(--color-warm-dark)' }}>{value}</div>
      </div>
    </div>
  )
}

// ----------------------------------------------------------
// Order detail page
// ----------------------------------------------------------

interface PageProps {
  params: Promise<{ id: string }>
}

export default function AdminOrderDetailPage({ params }: PageProps) {
  const { id } = use(params)
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { toasts, toast, removeToast } = useToast()
  const [showCancelInput, setShowCancelInput] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [localStatus, setLocalStatus] = useState<OrderStatus | undefined>(undefined)

  useEffect(() => {
    async function loadOrder() {
      setIsLoading(true)
      const data = await getAdminOrderById(id)
      setOrder(data)
      if (data) {
        setLocalStatus(data.status)
        if (data.order_number) {
          document.title = `Order #${data.order_number} | Chamanlal Raskadam Bhandar`
        }
      }
      setIsLoading(false)
    }
    loadOrder()
  }, [id])

  if (isLoading) {
    return <div className="p-8 text-center text-warm-500">Loading order details…</div>
  }

  if (!order) {
    notFound()
    return null
  }

  const statusActions = getStatusActions(localStatus ?? order.status)

  async function handleStatusChange(nextStatus: OrderStatus) {
    setLocalStatus(nextStatus)
    const res = await updateAdminOrderStatusAction(id, nextStatus)
    if (res.success) {
      toast.success(
        'Status updated',
        `Order ${order?.order_number} moved to "${getOrderStatusLabel(nextStatus)}".`
      )
    } else {
      toast.error('Update Failed', res.error || 'Failed to update order status.')
    }
  }

  async function handleCancel() {
    if (!cancelReason.trim()) {
      toast.error('Reason required', 'Please provide a cancellation reason.')
      return
    }
    setLocalStatus('cancelled')
    setShowCancelInput(false)
    const res = await updateAdminOrderStatusAction(id, 'cancelled', cancelReason.trim())
    if (res.success) {
      toast.success(
        'Order cancelled',
        `Order ${order?.order_number} has been cancelled.`
      )
    } else {
      toast.error('Cancellation Failed', res.error || 'Failed to cancel order.')
    }
  }

  const currentStatus = localStatus ?? order.status

  return (
    <div className="page-enter" style={{ padding: '1.5rem', maxWidth: 900 }}>
      {/* Back link */}
      <Link
        href="/admin/orders"
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: '1.25rem', paddingLeft: 0, color: 'var(--color-text-muted)' }}
      >
        <ArrowLeft size={16} />
        Back to Orders
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '1.25rem',
              fontWeight: 600,
              color: 'var(--color-warm-dark)',
            }}
          >
            {order.order_number}
          </h1>
          <div style={{ marginTop: '0.375rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className={`badge ${getOrderStatusColor(currentStatus)}`}>
              {getOrderStatusLabel(currentStatus)}
            </span>
            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem' }}>
              {formatDateTime(order.created_at)}
            </span>
          </div>
        </div>

        {/* Status actions */}
        <div className="flex flex-col sm:flex-row w-full sm:w-auto gap-2 mt-4 sm:mt-0">
          {statusActions.map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.nextStatus}
                className="btn w-full sm:w-auto h-12 sm:h-auto sm:btn-sm shadow-sm"
                style={action.style}
                onClick={() => handleStatusChange(action.nextStatus)}
              >
                <Icon size={18} className="sm:hidden" />
                <Icon size={15} className="hidden sm:block" />
                {action.label}
              </button>
            )
          })}

          {/* Cancel button (only for non-terminal statuses) */}
          {!['completed', 'cancelled'].includes(currentStatus) && (
            <button
              className="btn w-full sm:w-auto h-12 sm:h-auto sm:btn-sm"
              style={{ background: 'hsl(0, 80%, 94%)', color: 'hsl(0, 72%, 38%)', border: 'none' }}
              onClick={() => setShowCancelInput(!showCancelInput)}
            >
              <XCircle size={18} className="sm:hidden" />
              <XCircle size={15} className="hidden sm:block" />
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Cancel reason input */}
      {showCancelInput && (
        <div
          className="card"
          style={{
            padding: '1rem 1.25rem',
            marginBottom: '1.25rem',
            border: '1px solid hsl(0, 72%, 80%)',
            background: 'hsl(0, 80%, 97%)',
          }}
        >
          <div className="flex items-start gap-2 mb-3">
            <AlertTriangle size={16} style={{ color: 'hsl(0, 72%, 40%)', flexShrink: 0, marginTop: 2 }} />
            <p style={{ fontSize: '0.875rem', color: 'hsl(0, 72%, 36%)', fontWeight: 500 }}>
              Please provide a reason for cancellation. The customer may be notified.
            </p>
          </div>
          <textarea
            className="form-input"
            rows={3}
            placeholder="e.g. Item out of stock, Customer requested cancellation…"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            style={{ marginBottom: '0.75rem' }}
          />
          <div className="flex gap-2">
            <button
              className="btn btn-sm"
              style={{ background: 'hsl(0, 72%, 51%)', color: 'white', border: 'none' }}
              onClick={handleCancel}
            >
              Confirm Cancellation
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowCancelInput(false)}>
              Go Back
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        {/* Customer info */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h2
            style={{
              fontSize: '0.8125rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--color-text-muted)',
              marginBottom: '0.75rem',
            }}
          >
            Customer
          </h2>
          <div style={{ borderTop: '1px solid var(--color-border)' }}>
            <DetailRow icon={User} label="Name" value={order.customer_name} />
            <DetailRow icon={Phone} label="Phone" value={order.customer_phone} />
            <DetailRow icon={Mail} label="Email" value={order.customer_email} />
          </div>
        </div>

        {/* Fulfillment info */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h2
            style={{
              fontSize: '0.8125rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--color-text-muted)',
              marginBottom: '0.75rem',
            }}
          >
            Fulfillment
          </h2>
          <div style={{ borderTop: '1px solid var(--color-border)' }}>
            <DetailRow icon={PackageCheck} label="Type" value={order.fulfillment_type === 'pickup' ? 'Store Pickup' : 'Home Delivery'} />
            {order.fulfillment_type === 'delivery' && (
              <DetailRow icon={MapPin} label="Delivery Address" value={order.delivery_address} />
            )}
            <DetailRow icon={Calendar} label="Scheduled At" value={order.scheduled_at ? formatDateTime(order.scheduled_at) : null} />
            <DetailRow icon={StickyNote} label="Special Notes" value={order.special_notes} />
          </div>
        </div>

        {/* Payment info */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h2
            style={{
              fontSize: '0.8125rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--color-text-muted)',
              marginBottom: '0.75rem',
            }}
          >
            Payment
          </h2>
          <div style={{ borderTop: '1px solid var(--color-border)' }}>
            <DetailRow icon={CreditCard} label="Method" value={order.payment_method ?? 'Not specified'} />
            <DetailRow icon={CheckCircle2} label="Payment Status" value={order.payment_status} />
            {order.cancelled_reason && (
              <DetailRow icon={XCircle} label="Cancellation Reason" value={order.cancelled_reason} />
            )}
          </div>
        </div>
      </div>

      {/* Order items */}
      <div className="card" style={{ marginTop: '1.25rem' }}>
        <div
          style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.0625rem',
              color: 'var(--color-warm-dark)',
            }}
          >
            Order Items
          </h2>
        </div>

        {!order.items || order.items.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <p style={{ fontSize: '0.875rem' }}>
              No items recorded for this mock order. Real orders will list items here.
            </p>
          </div>
        ) : (
          <>
            <div className="table-wrapper hidden sm:block" style={{ border: 'none', borderRadius: 0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Unit</th>
                    <th style={{ textAlign: 'right' }}>Unit Price</th>
                    <th style={{ textAlign: 'center' }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 500 }}>{item.product_name}</td>
                      <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem' }}>{item.unit}</td>
                      <td style={{ textAlign: 'right' }}>{formatPrice(item.unit_price)}</td>
                      <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatPrice(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Order Items List */}
            <div className="sm:hidden flex flex-col gap-3 p-4 bg-cream-50">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between items-start pb-3 border-b border-border/50 last:border-0 last:pb-0">
                  <div>
                    <div className="font-medium text-warm-900">{item.product_name}</div>
                    <div className="text-xs text-text-muted mt-0.5">
                      {item.quantity} × {formatPrice(item.unit_price)} / {item.unit}
                    </div>
                  </div>
                  <div className="font-semibold text-warm-900">
                    {formatPrice(item.subtotal)}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div
              style={{
                padding: '1rem 1.25rem',
                borderTop: '1px solid var(--color-border)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '0.375rem',
              }}
            >
              <div className="flex gap-8">
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Subtotal</span>
                <span style={{ fontSize: '0.875rem' }}>{formatPrice(order.subtotal)}</span>
              </div>
              {order.delivery_fee > 0 && (
                <div className="flex gap-8">
                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Delivery Fee</span>
                  <span style={{ fontSize: '0.875rem' }}>{formatPrice(order.delivery_fee)}</span>
                </div>
              )}
              <div className="flex gap-8" style={{ paddingTop: '0.375rem', borderTop: '1px solid var(--color-border)', width: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem' }}>Total</span>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-brand)' }}>
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Timestamps */}
      <div
        style={{
          marginTop: '1.25rem',
          fontSize: '0.8125rem',
          color: 'var(--color-text-muted)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <span>Created: {formatDateTime(order.created_at)}</span>
        {order.confirmed_at && <span>Confirmed: {formatDateTime(order.confirmed_at)}</span>}
        {order.completed_at && <span>Completed: {formatDateTime(order.completed_at)}</span>}
      </div>

      <ToastViewport toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
