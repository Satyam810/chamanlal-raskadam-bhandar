import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  ShoppingBag,
  Clock,
  Phone,
  Mail,
  MapPin,
  Calendar,
  ExternalLink,
  ChevronRight,
  User,
} from 'lucide-react'
import { getAdminCustomerDetail } from '@/lib/supabase/admin-actions'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import CustomerDetailClient from './CustomerDetailClient'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

export default async function AdminCustomerDetailPage({ params }: Props) {
  const { id } = await params
  const { customer, orders } = await getAdminCustomerDetail(id)

  if (!customer) {
    notFound()
  }

  const avgOrderValue =
    customer.orders_count > 0 ? customer.total_spent / customer.orders_count : 0

  return (
    <div className="space-y-6">
      {/* Back link */}
      <div>
        <Link
          href="/admin/customers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-warm-600 hover:text-brand transition-colors"
        >
          <ArrowLeft size={14} /> Back to Customer Directory
        </Link>
      </div>

      {/* Customer Header Summary */}
      <div className="bg-surface rounded-2xl border border-border p-6 sm:p-7 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-16 h-16 rounded-full bg-saffron-100 border border-saffron-200 flex items-center justify-center text-brand font-display text-2xl font-bold shrink-0">
            {(customer.full_name || customer.email || 'C').charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-2xl sm:text-3xl text-warm-900 font-bold">
                {customer.full_name || 'Anonymous Customer'}
              </h1>
              <Badge variant={customer.role === 'owner' ? 'brand' : customer.role === 'manager' ? 'info' : customer.role === 'staff' ? 'warning' : 'neutral'}>
                {customer.role.toUpperCase()}
              </Badge>
              {customer.is_banned ? (
                <span className="text-xs font-semibold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200">
                  Disabled
                </span>
              ) : (
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Active
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 mt-2 flex-wrap text-xs text-warm-500">
              {customer.email && (
                <span className="flex items-center gap-1">
                  <Mail size={13} className="text-warm-400" /> {customer.email}
                </span>
              )}
              {customer.phone && (
                <span className="flex items-center gap-1">
                  <Phone size={13} className="text-warm-400" /> {customer.phone}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar size={13} className="text-warm-400" /> Member since{' '}
                {new Date(customer.created_at).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Lifetime Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-surface rounded-xl border border-border p-5">
          <span className="text-xs text-warm-400 font-medium block mb-1">Total Orders</span>
          <span className="text-2xl font-bold text-warm-900 leading-none">
            {customer.orders_count}
          </span>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5">
          <span className="text-xs text-warm-400 font-medium block mb-1">Lifetime Spent</span>
          <span className="text-2xl font-bold text-brand leading-none">
            {formatPrice(customer.total_spent)}
          </span>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5">
          <span className="text-xs text-warm-400 font-medium block mb-1">Average Order Value</span>
          <span className="text-2xl font-bold text-warm-900 leading-none">
            {formatPrice(avgOrderValue)}
          </span>
        </div>
      </div>

      {/* Customer Management Actions & Profile */}
      <CustomerDetailClient customer={customer} />

      {/* Order History Table */}
      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-border bg-cream-50/50 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-warm-900">
              Customer Order History ({orders.length})
            </h2>
            <p className="text-warm-500 text-xs">
              Complete historical order snapshots and delivery records
            </p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="p-10 text-center">
            <ShoppingBag size={28} className="text-warm-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-warm-900">No orders placed yet</p>
            <p className="text-xs text-warm-500 mt-0.5">
              This customer hasn&apos;t completed any checkout orders yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-cream-50/30 text-[11px] font-bold uppercase tracking-wider text-warm-500">
                  <th className="py-3 px-4 sm:px-6">Order #</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Fulfillment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Items</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream-50/30 transition-colors">
                    <td className="py-3.5 px-4 sm:px-6 font-bold text-warm-900">
                      {order.order_number}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-warm-500">
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-xs capitalize text-warm-700 font-medium">
                      {order.fulfillment_type}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          order.status === 'completed'
                            ? 'success'
                            : order.status === 'cancelled'
                            ? 'error'
                            : 'warning'
                        }
                      >
                        {order.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-center text-xs font-semibold text-warm-800">
                      {order.items?.length || 0}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-warm-900">
                      {formatPrice(order.total)}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="btn btn-secondary btn-sm text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <span>View</span>
                        <ChevronRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
