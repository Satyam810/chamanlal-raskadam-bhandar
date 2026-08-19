import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Package,
  Truck,
  MapPin,
  Phone,
  User,
  AlertCircle,
  HelpCircle,
} from 'lucide-react'
import type { Metadata } from 'next'
import { getCustomerProfile, getCustomerOrderById } from '@/lib/supabase/customer-actions'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import ReorderButton from './ReorderButton'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const order = await getCustomerOrderById(id)
  if (!order?.order_number) {
    return { title: 'My Order' }
  }
  return {
    title: `Order #${order.order_number}`,
  }
}

export default async function CustomerOrderDetailPage({ params }: Props) {
  const { id } = await params
  const { user } = await getCustomerProfile()

  if (!user) {
    redirect(`/account/login?redirect=/account/orders/${id}`)
  }

  const order = await getCustomerOrderById(id)

  if (!order) {
    notFound()
  }

  const isCancelled = order.status === 'cancelled'

  const stages = [
    { key: 'new', label: 'Order Placed', desc: 'Received by store' },
    { key: 'preparing', label: 'Preparing', desc: 'Freshly packed & weighed' },
    { key: 'ready', label: 'Ready for Pickup', desc: order.fulfillment_type === 'delivery' ? 'Out for delivery' : 'Ready at counter' },
    { key: 'completed', label: 'Completed', desc: 'Delivered / Collected' },
  ]

  function getStageIndex(status: string): number {
    if (status === 'new') return 0
    if (status === 'confirmed' || status === 'preparing') return 1
    if (status === 'ready') return 2
    if (status === 'completed') return 3
    return 0
  }

  const currentIndex = getStageIndex(order.status)

  return (
    <div className="container-main section-padding page-enter max-w-4xl">
      {/* Back Link */}
      <div className="mb-6">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-warm-600 hover:text-brand transition-colors"
        >
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
      </div>

      {/* Header */}
      <div className="bg-surface rounded-2xl border border-border p-6 sm:p-8 mb-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6 mb-6">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-2xl sm:text-3xl text-warm-900 font-bold">
                {order.order_number}
              </h1>
              <Badge
                variant={order.status === 'completed' ? 'success' : isCancelled ? 'error' : 'warning'}
              >
                {order.status.toUpperCase()}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-warm-500 mt-1">
              Placed on{' '}
              {new Date(order.created_at).toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ReorderButton orderId={order.id} items={order.items} />
          </div>
        </div>

        {/* ── Visual Lifecycle Stepper ── */}
        {isCancelled ? (
          <div className="p-4 sm:p-5 bg-red-50/80 border border-red-200 rounded-xl text-red-900 flex items-start gap-3">
            <AlertCircle size={22} className="text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-base">This order has been cancelled</p>
              <p className="text-sm opacity-90 mt-1">
                {order.cancelled_reason || 'Order cancelled per store schedule or customer request.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="py-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-warm-400 mb-6">
              Live Order Status Tracking
            </h2>

            <div className="relative">
              {/* Stepper Grid */}
              <div className="grid grid-cols-4 gap-2 sm:gap-4 relative z-10">
                {stages.map((stage, idx) => {
                  const isCompleted = order.status === 'completed'
                  const isDone = idx < currentIndex || isCompleted
                  const isCurrent = idx === currentIndex && !isCompleted

                  return (
                    <div key={stage.key} className="flex flex-col items-center text-center">
                      <div
                        className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-colors mb-2 ${
                          isDone
                            ? 'bg-emerald-600 text-white'
                            : isCurrent
                            ? 'bg-brand text-white ring-4 ring-saffron-100 shadow-brand'
                            : 'bg-cream-100 text-warm-400 border border-border'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </div>
                      <span
                        className={`text-[11px] sm:text-xs font-bold block leading-tight ${
                          isDone || isCurrent ? 'text-warm-900' : 'text-warm-400'
                        }`}
                      >
                        {stage.label}
                      </span>
                      <span className="text-[9px] sm:text-[10px] text-warm-400 hidden sm:block mt-0.5 leading-tight">
                        {stage.desc}
                      </span>
                    </div>
                  )
                })}
              </div>

              {/* Progress Line */}
              <div
                className="absolute top-[18px] sm:top-[22px] left-[12%] right-[12%] h-[3px] bg-cream-200 -z-0"
                aria-hidden="true"
              >
                <div
                  className={`h-full transition-all duration-500 ${order.status === 'completed' ? 'bg-emerald-600' : 'bg-brand'}`}
                  style={{
                    width: `${Math.max(0, (currentIndex / (stages.length - 1)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Grid: Order Items & Delivery Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Items list */}
        <div className="md:col-span-7 bg-surface rounded-2xl border border-border overflow-hidden shadow-sm p-6 sm:p-7">
          <h2 className="font-display text-lg font-bold text-warm-900 border-b border-border pb-4 mb-4">
            Items in Order ({order.items?.length || 0})
          </h2>

          <div className="divide-y divide-border">
            {order.items?.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-warm-900 text-sm">{item.product_name}</h3>
                  <p className="text-xs text-warm-500">
                    {formatPrice(item.unit_price)} × {item.quantity} {item.unit}
                  </p>
                </div>
                <span className="font-bold text-warm-900 text-sm">
                  {formatPrice(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-border/80 pt-4 mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-warm-600">
              <span>Subtotal</span>
              <span className="font-medium text-warm-900">{formatPrice(order.subtotal)}</span>
            </div>

            {order.delivery_fee > 0 && (
              <div className="flex justify-between text-warm-600">
                <span>Delivery Fee</span>
                <span className="font-medium text-warm-900">{formatPrice(order.delivery_fee)}</span>
              </div>
            )}

            <div className="border-t border-border border-dashed pt-3 flex justify-between text-base font-bold text-warm-900">
              <span>Total Amount</span>
              <span className="text-brand text-lg">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Fulfillment & Info */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-surface rounded-2xl border border-border shadow-sm p-6">
            <h2 className="font-display text-lg font-bold text-warm-900 border-b border-border pb-3 mb-4">
              Fulfillment Information
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-md bg-cream-100 flex items-center justify-center text-brand shrink-0">
                  {order.fulfillment_type === 'delivery' ? <Truck size={16} /> : <Package size={16} />}
                </div>
                <div>
                  <span className="text-xs text-warm-400 block font-medium">Method</span>
                  <span className="font-semibold text-warm-900 capitalize">
                    {order.fulfillment_type === 'delivery' ? 'Home Delivery' : 'Store Counter Pickup'}
                  </span>
                </div>
              </div>

              {order.delivery_address && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-md bg-cream-100 flex items-center justify-center text-brand shrink-0">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <span className="text-xs text-warm-400 block font-medium">Delivery Destination</span>
                    <span className="text-warm-800 leading-snug">{order.delivery_address}</span>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-md bg-cream-100 flex items-center justify-center text-brand shrink-0">
                  <User size={16} />
                </div>
                <div>
                  <span className="text-xs text-warm-400 block font-medium">Customer Contact</span>
                  <span className="font-medium text-warm-900 block">{order.customer_name}</span>
                  <span className="text-warm-600 block">{order.customer_phone}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface rounded-2xl border border-border shadow-sm p-6">
            <h2 className="font-display text-lg font-bold text-warm-900 border-b border-border pb-3 mb-4">
              Payment Details
            </h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-warm-500">Method:</span>
                <span className="font-semibold text-warm-900 uppercase">
                  {order.payment_method || 'Cash on Hand'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-warm-500">Status:</span>
                <Badge variant={order.payment_status === 'paid' ? 'success' : 'neutral'}>
                  {order.payment_status.toUpperCase()}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
