import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, ShoppingBag, ChevronRight, Package, Clock, Truck } from 'lucide-react'
import { getCustomerProfile, getCustomerOrders } from '@/lib/supabase/customer-actions'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'My Orders',
}

export default async function CustomerOrdersPage() {
  const { user } = await getCustomerProfile()

  if (!user) {
    redirect('/account/login?redirect=/account/orders')
  }

  const orders = await getCustomerOrders()

  return (
    <div className="container-main section-padding page-enter max-w-5xl">
      {/* Breadcrumb / Back */}
      <div className="mb-6">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-warm-600 hover:text-brand transition-colors"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl text-warm-900 font-bold">
            My Orders
          </h1>
          <p className="text-warm-500 text-sm mt-1">
            Complete history of your orders and live fulfillment updates
          </p>
        </div>
        <Link href="/menu" className="btn btn-primary btn-sm self-start sm:self-auto shadow-brand">
          Order Sweets
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-border p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-cream-100 rounded-full flex items-center justify-center text-warm-400 mx-auto mb-4">
            <ShoppingBag size={32} />
          </div>
          <h2 className="font-bold text-warm-900 text-xl mb-2">No orders found</h2>
          <p className="text-warm-500 text-sm max-w-md mx-auto mb-6">
            You have not placed any orders yet with this account. Browse our fresh sweets catalog and place your first order.
          </p>
          <Link href="/menu" className="btn btn-primary btn-md shadow-brand">
            Browse Our Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isCompleted = order.status === 'completed'
            const isCancelled = order.status === 'cancelled'
            const badgeVariant = isCompleted ? 'success' : isCancelled ? 'error' : 'warning'

            return (
              <div
                key={order.id}
                className="bg-surface rounded-2xl border border-border overflow-hidden shadow-sm hover:border-brand/40 transition-all p-5 sm:p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 mb-4">
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-bold text-warm-900 text-lg font-display">
                        {order.order_number}
                      </span>
                      <Badge variant={badgeVariant}>
                        {order.status.toUpperCase()}
                      </Badge>
                      <span className="text-xs font-semibold px-2.5 py-1 bg-cream-100 text-warm-700 rounded-full flex items-center gap-1">
                        {order.fulfillment_type === 'delivery' ? <Truck size={12} /> : <Package size={12} />}
                        {order.fulfillment_type === 'delivery' ? 'Home Delivery' : 'Store Pickup'}
                      </span>
                    </div>
                    <p className="text-xs text-warm-500 mt-1.5">
                      Placed on{' '}
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-xs text-warm-400 block font-medium">Order Total</span>
                    <span className="font-bold text-warm-900 text-xl text-brand">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>

                {/* Items Summary */}
                <div className="space-y-2 mb-4">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-sm text-warm-700"
                    >
                      <span>
                        <span className="font-semibold text-warm-900">{item.quantity}x</span>{' '}
                        {item.product_name}
                      </span>
                      <span className="font-medium text-warm-900">
                        {formatPrice(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer Action */}
                <div className="border-t border-border/60 pt-4 flex items-center justify-between gap-4 flex-wrap">
                  <div className="text-xs text-warm-500">
                    Payment:{' '}
                    <span className="font-semibold text-warm-800 uppercase">
                      {order.payment_method || 'Cash'}
                    </span>{' '}
                    ({order.payment_status})
                  </div>

                  <Link
                    href={`/account/orders/${order.id}`}
                    className="btn btn-secondary btn-sm group"
                  >
                    <span>View Full Details & Tracking</span>
                    <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
