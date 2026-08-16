'use client'

import { use, useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Package, MapPin, Phone, Home, Receipt } from 'lucide-react'

import { formatPrice, formatDate, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { mockBusinessSettings } from '@/lib/mock-data'
import { Order } from '@/types'

export default function OrderConfirmationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await fetch(`/api/orders/${token}`)
        const result = await response.json()
        
        if (response.ok && result.data) {
          setOrder(result.data)
        } else {
          setError(result.error?.message || 'Order not found')
        }
      } catch (err) {
        setError('Failed to load order details')
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrder()
  }, [token])

  if (isLoading) {
    return (
      <div className="container-main section-padding min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-cream-200 border-t-brand rounded-full animate-spin" />
          <p className="text-warm-500 font-medium">Loading your order...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="container-main section-padding min-h-[70vh] flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-6">
          <Receipt size={32} />
        </div>
        <h1 className="section-title mb-4">Order Not Found</h1>
        <p className="text-warm-600 mb-8 max-w-md mx-auto">
          {error || "We couldn't find an order with this secure token. It may have expired or the link might be incorrect."}
        </p>
        <Link href="/" className="btn btn-primary">
          <Home size={18} />
          Return to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="container-main section-padding page-enter min-h-screen">
      <div className="max-w-3xl mx-auto">
        
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto mb-6 shadow-sm">
            <CheckCircle2 size={48} strokeWidth={1.5} />
          </div>
          <h1 className="section-title mb-3">Order Confirmed</h1>
          <p className="text-warm-600 text-lg">
            Thank you, {order.customer_name}. We&apos;ve received your order.
          </p>
          
          <div className="mt-8 p-4 bg-brand/10 border border-brand/20 rounded-lg inline-block text-brand-dark text-sm max-w-md">
            <strong>Phase 1 Demo Note:</strong> This is a mock order confirmation. In Phase 2, this will display real items loaded securely using the nanoid token in the URL.
          </div>
        </div>

        {/* Order Card */}
        <div className="bg-surface rounded-2xl border border-border shadow-md overflow-hidden mb-8">
          {/* Card Header */}
          <div className="bg-cream-50 border-b border-border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-warm-500 mb-1">Order Number</p>
              <p className="text-lg font-mono font-bold text-warm-900">{order.order_number}</p>
            </div>
            <div className="flex flex-col sm:items-end gap-2">
              <p className="text-sm text-warm-500">{formatDate(order.created_at)}</p>
              <Badge className={getOrderStatusColor(order.status)}>
                {getOrderStatusLabel(order.status)}
              </Badge>
            </div>
          </div>

          <div className="p-6 lg:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              {/* Order Info */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-warm-900 mb-4 flex items-center gap-2">
                  <Package size={16} className="text-brand" />
                  Order Details
                </h3>
                <ul className="space-y-3 text-sm text-warm-700">
                  <li className="flex gap-2">
                    <span className="font-medium w-24">Type:</span>
                    <span className="capitalize">{order.fulfillment_type}</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-medium w-24">Payment:</span>
                    <span className="capitalize">{(order.payment_method || 'Cash').replace(/_/g, ' ')}</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-medium w-24">Status:</span>
                    <span className="capitalize">{order.payment_status}</span>
                  </li>
                </ul>
              </div>

              {/* Customer Info */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-warm-900 mb-4 flex items-center gap-2">
                  <MapPin size={16} className="text-brand" />
                  {order.fulfillment_type === 'delivery' ? 'Delivery To' : 'Customer Info'}
                </h3>
                <p className="text-sm text-warm-700 font-medium mb-1">{order.customer_name}</p>
                {order.fulfillment_type === 'delivery' && order.delivery_address && (
                  <p className="text-sm text-warm-600 mb-2 leading-relaxed">
                    {order.delivery_address}
                  </p>
                )}
              </div>
            </div>

            <div className="divider mb-8" />

            {/* Items Summary (Empty in demo, ready for Phase 2) */}
            <h3 className="text-lg font-display text-warm-900 mb-6">Order Summary</h3>
            
            {order.items && order.items.length > 0 ? (
              <div className="space-y-4 mb-8">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm">
                    <div className="flex gap-4">
                      <span className="text-warm-500">{item.quantity}x</span>
                      <span className="font-medium text-warm-900">{item.product_name}</span>
                    </div>
                    <span className="text-warm-900">{formatPrice(item.subtotal)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-cream-50 p-4 rounded-lg text-center text-sm text-warm-500 mb-8 border border-border border-dashed">
                Order items will appear here in Phase 2
              </div>
            )}

            {/* Totals */}
            <div className="space-y-3 text-sm text-warm-700 bg-cream-50 p-6 rounded-xl border border-border">
              <div className="flex justify-between items-center">
                <span>Subtotal</span>
                <span className="font-medium">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Delivery Fee</span>
                <span className="font-medium">{formatPrice(order.delivery_fee)}</span>
              </div>
              <div className="divider my-2" />
              <div className="flex justify-between items-center">
                <span className="text-base font-bold text-warm-900">Total</span>
                <span className="text-lg font-bold text-brand">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action / Contact Footer */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between text-sm">
          <Link href="/" className="btn btn-secondary w-full sm:w-auto">
            <Home size={16} />
            Back to Home
          </Link>
          
          <div className="flex items-center gap-2 text-warm-600">
            <span>Questions?</span>
            <a href={`tel:${mockBusinessSettings.mobile || ''}`} className="font-medium text-brand hover:underline flex items-center gap-1">
              <Phone size={14} />
              Call us
            </a>
          </div>
        </div>

      </div>
    </div>
  )
}
