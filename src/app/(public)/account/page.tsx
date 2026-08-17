import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  User,
  ShoppingBag,
  Package,
  Clock,
  ArrowRight,
  MapPin,
  Phone,
  LogOut,
  ChevronRight,
} from 'lucide-react'
import { getCustomerProfile, getCustomerOrders } from '@/lib/supabase/customer-actions'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import CustomerLogoutButton from './CustomerLogoutButton'

export const dynamic = 'force-dynamic'

export default async function CustomerAccountPage() {
  const { user, profile } = await getCustomerProfile()

  if (!user) {
    redirect('/account/login')
  }

  const orders = await getCustomerOrders()
  const recentOrders = orders.slice(0, 3)

  const displayName = profile?.full_name || user.email?.split('@')[0] || 'Valued Customer'
  const isStaffUser = profile?.role && ['owner', 'manager', 'staff'].includes(profile.role)

  return (
    <div className="container-main section-padding page-enter max-w-5xl">
      {/* Role-Aware Staff Banner */}
      {isStaffUser && (
        <div className="mb-6 p-4 bg-saffron-50 border border-saffron-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 bg-brand text-white text-xs font-bold uppercase rounded-md tracking-wider">
              {profile?.role}
            </span>
            <p className="text-sm font-medium text-warm-900">
              You are signed in with administrative privileges.
            </p>
          </div>
          <Link
            href="/admin"
            className="btn btn-primary btn-sm self-start sm:self-auto gap-1.5 shadow-brand text-xs font-semibold"
          >
            Go to Admin Dashboard <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Header Profile Strip */}
      <div className="bg-surface rounded-2xl border border-border p-6 sm:p-8 mb-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-16 h-16 rounded-full bg-saffron-100 border border-saffron-200 flex items-center justify-center text-brand font-display text-2xl font-bold shrink-0">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl sm:text-3xl text-warm-900 font-bold">
                Namaste, {displayName}
              </h1>
            </div>
            <p className="text-warm-500 text-sm mt-0.5">{user.email}</p>
            {profile?.phone && (
              <p className="text-warm-500 text-xs flex items-center gap-1 mt-1">
                <Phone size={12} /> {profile.phone}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <Link href="/account/profile" className="btn btn-secondary btn-sm flex-1 md:flex-initial">
            <User size={16} />
            Edit Profile
          </Link>
          <CustomerLogoutButton />
        </div>
      </div>

      {/* Quick Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
        <div className="bg-surface rounded-xl border border-border p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-cream-100 flex items-center justify-center text-brand shrink-0">
            <Package size={24} />
          </div>
          <div>
            <span className="text-2xl font-bold text-warm-900 leading-none block">
              {orders.length}
            </span>
            <span className="text-xs text-warm-500 font-medium">Total Orders Placed</span>
          </div>
        </div>

        <div className="bg-surface rounded-xl border border-border p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-cream-100 flex items-center justify-center text-brand shrink-0">
            <Clock size={24} />
          </div>
          <div>
            <span className="text-2xl font-bold text-warm-900 leading-none block">
              {orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled').length}
            </span>
            <span className="text-xs text-warm-500 font-medium">Active Orders</span>
          </div>
        </div>

        <Link
          href="/menu"
          className="bg-brand text-white rounded-xl p-5 flex items-center justify-between group hover:bg-brand-dark transition-colors shadow-brand"
        >
          <div>
            <span className="font-bold text-base block mb-0.5">Explore Menu</span>
            <span className="text-xs text-saffron-100">Order fresh sweets today</span>
          </div>
          <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Recent Orders Section */}
      <div className="bg-surface rounded-2xl border border-border overflow-hidden shadow-sm mb-8">
        <div className="p-5 sm:p-6 border-b border-border flex items-center justify-between bg-cream-50/50">
          <div>
            <h2 className="font-display text-xl font-bold text-warm-900">Recent Orders</h2>
            <p className="text-warm-500 text-xs">Track current status or reorder previous favourites</p>
          </div>
          {orders.length > 0 && (
            <Link
              href="/account/orders"
              className="text-sm font-semibold text-brand hover:text-brand-dark transition-colors inline-flex items-center gap-1"
            >
              View All ({orders.length}) <ChevronRight size={16} />
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-16 h-16 bg-cream-100 rounded-full flex items-center justify-center text-warm-400 mx-auto mb-4">
              <ShoppingBag size={32} />
            </div>
            <h3 className="font-bold text-warm-900 text-lg mb-1">No orders yet</h3>
            <p className="text-warm-500 text-sm max-w-sm mx-auto mb-6">
              When you place orders for our traditional sweets, they will show up here.
            </p>
            <Link href="/menu" className="btn btn-primary btn-md shadow-brand">
              Browse Sweets
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-cream-50/30 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-warm-900 text-base">{order.order_number}</span>
                    <Badge variant={order.status === 'completed' ? 'success' : order.status === 'cancelled' ? 'error' : 'warning'}>
                      {order.status.toUpperCase()}
                    </Badge>
                    <span className="text-xs text-warm-400 font-medium capitalize">
                      {order.fulfillment_type}
                    </span>
                  </div>
                  <p className="text-xs text-warm-500">
                    {new Date(order.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {' · '}
                    {order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'items'}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-border">
                  <div className="text-right">
                    <span className="text-xs text-warm-400 block font-medium">Total Amount</span>
                    <span className="font-bold text-warm-900 text-base">{formatPrice(order.total)}</span>
                  </div>
                  <Link
                    href={`/account/orders/${order.id}`}
                    className="btn btn-secondary btn-sm"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Account Navigation Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/account/orders"
          className="bg-surface rounded-xl border border-border p-5 hover:border-brand transition-colors group flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-cream-100 flex items-center justify-center text-brand">
              <ShoppingBag size={20} />
            </div>
            <div>
              <h3 className="font-bold text-warm-900 text-sm group-hover:text-brand transition-colors">
                My Orders History
              </h3>
              <p className="text-warm-500 text-xs">View full list of all your previous orders</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-warm-400 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        <Link
          href="/account/profile"
          className="bg-surface rounded-xl border border-border p-5 hover:border-brand transition-colors group flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-cream-100 flex items-center justify-center text-brand">
              <User size={20} />
            </div>
            <div>
              <h3 className="font-bold text-warm-900 text-sm group-hover:text-brand transition-colors">
                Profile & Saved Details
              </h3>
              <p className="text-warm-500 text-xs">Manage your name, phone number, and delivery address</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-warm-400 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  )
}
