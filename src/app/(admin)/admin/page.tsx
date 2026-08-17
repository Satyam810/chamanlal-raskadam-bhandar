'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Star,
  PackageCheck,
  Plus,
  Eye,
  Settings,
  Users,
  AlertTriangle,
  ChevronRight,
  Store,
} from 'lucide-react'
import { formatPrice, formatDateTime, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils'
import { useToast, ToastViewport } from '@/components/admin/Toast'
import type { ShopStatus, DashboardStats, Order, BusinessSettings, Product } from '@/types'
import {
  getAdminDashboardStats,
  getAdminRecentOrders,
  getAdminBusinessSettings,
  getAdminProducts,
  updateShopStatusAction,
} from '@/lib/supabase/admin-actions'

export default function AdminDashboardPage() {
  const { toasts, toast, removeToast } = useToast()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [settings, setSettings] = useState<BusinessSettings | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [s, o, b, p] = await Promise.all([
          getAdminDashboardStats(),
          getAdminRecentOrders(6),
          getAdminBusinessSettings(),
          getAdminProducts(),
        ])
        setStats(s)
        setRecentOrders(o)
        setSettings(b)
        setProducts(p)
      } catch (err) {
        console.error('Failed to load dashboard data:', err)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  async function handleShopStatus(status: ShopStatus) {
    setIsUpdatingStatus(true)
    const res = await updateShopStatusAction(status)
    if (res.success) {
      if (settings) {
        setSettings({ ...settings, shop_status: status })
      }
      toast.success(
        'Store Status Updated',
        `Shop status changed to "${status.replace('_', ' ').toUpperCase()}".`
      )
    } else {
      toast.error('Update Failed', res.error || 'Could not update status.')
    }
    setIsUpdatingStatus(false)
  }

  const shop_status = settings?.shop_status ?? 'open'
  const unavailableProducts = products.filter((p) => !p.is_available && !p.is_archived)
  const unpricedProducts = products.filter((p) => p.price === null && !p.is_archived)

  return (
    <div className="space-y-6 page-enter p-4 sm:p-6 max-w-7xl mx-auto">
      {/* ── Top Header Banner & Shop Status ── */}
      <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand">
              Operations Center
            </span>
            <span className="text-xs text-warm-400">·</span>
            <span className="text-xs text-warm-500 font-medium">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl text-warm-900 font-bold mt-1">
            {settings?.shop_name || 'Chamanlal Raskadam'} Dashboard
          </h1>
          <p className="text-warm-500 text-xs sm:text-sm mt-0.5">
            Real-time daily orders, live fulfillment pipeline, and store operations.
          </p>
        </div>

        {/* Live Shop Status Switch */}
        <div className="bg-cream-50/80 p-3 rounded-xl border border-border flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-warm-600">Store Status:</span>
            <span
              className={`badge ${
                shop_status === 'open'
                  ? 'shop-open'
                  : shop_status === 'temporarily_closed'
                  ? 'shop-temporarily-closed'
                  : 'shop-closed'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-current shrink-0" />
              {shop_status === 'open'
                ? 'OPEN FOR ORDERS'
                : shop_status === 'temporarily_closed'
                ? 'TEMP CLOSED'
                : 'CLOSED'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <button
              disabled={isUpdatingStatus || shop_status === 'open'}
              onClick={() => handleShopStatus('open')}
              className={`btn btn-sm text-xs font-bold flex-1 sm:flex-initial ${
                shop_status === 'open'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}
            >
              Open
            </button>
            <button
              disabled={isUpdatingStatus || shop_status === 'temporarily_closed'}
              onClick={() => handleShopStatus('temporarily_closed')}
              className={`btn btn-sm text-xs font-bold flex-1 sm:flex-initial ${
                shop_status === 'temporarily_closed'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white hover:bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              Pause
            </button>
            <button
              disabled={isUpdatingStatus || shop_status === 'closed'}
              onClick={() => handleShopStatus('closed')}
              className={`btn btn-sm text-xs font-bold flex-1 sm:flex-initial ${
                shop_status === 'closed'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-white hover:bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* ── Key Operational Metrics ── */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Today's Revenue */}
        <div className="col-span-2 bg-gradient-to-br from-brand to-brand-dark text-white rounded-2xl p-5 shadow-brand flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-saffron-100">
              Today&apos;s Revenue
            </span>
            <TrendingUp size={20} className="text-saffron-200" />
          </div>
          <div className="my-2">
            <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {stats ? formatPrice(stats.today_revenue) : '—'}
            </span>
          </div>
          <span className="text-[11px] text-saffron-100/90 font-medium">
            From completed & active customer orders today
          </span>
        </div>

        {/* Today's Orders */}
        <div className="bg-surface rounded-2xl border border-border p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-warm-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-warm-500">
              Today Orders
            </span>
            <ShoppingBag size={18} className="text-blue-600" />
          </div>
          <span className="font-display text-2xl sm:text-3xl font-bold text-warm-900 my-1">
            {stats ? stats.today_orders : '—'}
          </span>
          <span className="text-[10px] text-warm-400">Total received</span>
        </div>

        {/* New / Action Required */}
        <div className="bg-surface rounded-2xl border border-border p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              New Orders
            </span>
            <Star size={18} className="text-amber-500" />
          </div>
          <span className="font-display text-2xl sm:text-3xl font-bold text-amber-600 my-1">
            {stats ? stats.new_orders : '—'}
          </span>
          <span className="text-[10px] text-amber-700/80 font-medium">Needs confirmation</span>
        </div>

        {/* Preparing */}
        <div className="bg-surface rounded-2xl border border-border p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-warm-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-purple-600">
              Preparing
            </span>
            <Clock size={18} className="text-purple-500" />
          </div>
          <span className="font-display text-2xl sm:text-3xl font-bold text-purple-700 my-1">
            {stats ? stats.preparing_orders : '—'}
          </span>
          <span className="text-[10px] text-purple-600/80 font-medium">In kitchen</span>
        </div>

        {/* Ready / Delivery */}
        <div className="bg-surface rounded-2xl border border-border p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-warm-400">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Ready
            </span>
            <PackageCheck size={18} className="text-emerald-500" />
          </div>
          <span className="font-display text-2xl sm:text-3xl font-bold text-emerald-700 my-1">
            {stats ? stats.ready_orders : '—'}
          </span>
          <span className="text-[10px] text-emerald-600/80 font-medium">For pickup/dispatch</span>
        </div>
      </div>

      {/* ── Catalog / Stock Alerts Strip (if any) ── */}
      {(unavailableProducts.length > 0 || unpricedProducts.length > 0) && (
        <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 text-xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle size={18} className="text-amber-600 shrink-0" />
            <div>
              <span className="font-bold">Catalog Attention: </span>
              {unavailableProducts.length > 0 && (
                <span>{unavailableProducts.length} product(s) marked out of stock. </span>
              )}
              {unpricedProducts.length > 0 && (
                <span>{unpricedProducts.length} product(s) awaiting price configuration.</span>
              )}
            </div>
          </div>
          <Link
            href="/admin/products"
            className="btn btn-secondary btn-sm text-xs font-semibold self-start sm:self-auto bg-white"
          >
            Manage Products
          </Link>
        </div>
      )}

      {/* ── Quick Actions Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Link
          href="/admin/orders"
          className="bg-surface hover:border-brand border border-border rounded-xl p-4 transition-all group shadow-xs flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cream-100 text-brand flex items-center justify-center shrink-0">
              <ShoppingBag size={20} />
            </div>
            <div>
              <span className="font-bold text-warm-900 text-sm block group-hover:text-brand transition-colors">
                All Orders
              </span>
              <span className="text-[11px] text-warm-400">View & fulfill</span>
            </div>
          </div>
          <ChevronRight size={16} className="text-warm-400 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        <Link
          href="/admin/products/new"
          className="bg-surface hover:border-brand border border-border rounded-xl p-4 transition-all group shadow-xs flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cream-100 text-brand flex items-center justify-center shrink-0">
              <Plus size={20} />
            </div>
            <div>
              <span className="font-bold text-warm-900 text-sm block group-hover:text-brand transition-colors">
                Add Sweet
              </span>
              <span className="text-[11px] text-warm-400">New menu item</span>
            </div>
          </div>
          <ChevronRight size={16} className="text-warm-400 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        <Link
          href="/admin/customers"
          className="bg-surface hover:border-brand border border-border rounded-xl p-4 transition-all group shadow-xs flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cream-100 text-brand flex items-center justify-center shrink-0">
              <Users size={20} />
            </div>
            <div>
              <span className="font-bold text-warm-900 text-sm block group-hover:text-brand transition-colors">
                Customers
              </span>
              <span className="text-[11px] text-warm-400">Accounts & records</span>
            </div>
          </div>
          <ChevronRight size={16} className="text-warm-400 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        <Link
          href="/admin/settings"
          className="bg-surface hover:border-brand border border-border rounded-xl p-4 transition-all group shadow-xs flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cream-100 text-brand flex items-center justify-center shrink-0">
              <Settings size={20} />
            </div>
            <div>
              <span className="font-bold text-warm-900 text-sm block group-hover:text-brand transition-colors">
                Shop Info
              </span>
              <span className="text-[11px] text-warm-400">Timings & contact</span>
            </div>
          </div>
          <ChevronRight size={16} className="text-warm-400 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* ── Recent Live Orders Table ── */}
      <div className="bg-surface rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="p-5 sm:p-6 border-b border-border bg-cream-50/50 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-warm-900">Recent Customer Orders</h2>
            <p className="text-warm-500 text-xs">Latest customer orders needing confirmation and dispatch</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-semibold text-brand hover:text-brand-dark transition-colors inline-flex items-center gap-1"
          >
            View All Orders <ChevronRight size={14} />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBag size={32} className="text-warm-400 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-bold text-warm-900">No orders received yet</p>
            <p className="text-xs text-warm-500 mt-1">
              Customer orders placed from the storefront will appear here instantly.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-cream-50/30 text-[11px] font-bold uppercase tracking-wider text-warm-500">
                  <th className="py-3.5 px-4 sm:px-6">Order #</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Total</th>
                  <th className="py-3.5 px-4">Placed At</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream-50/40 transition-colors">
                    <td className="py-3.5 px-4 sm:px-6 font-bold text-warm-900">
                      {order.order_number}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-warm-900 block leading-tight">
                        {order.customer_name}
                      </span>
                      <span className="text-xs text-warm-400">{order.customer_phone}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold capitalize text-warm-700">
                      {order.fulfillment_type}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`badge ${getOrderStatusColor(order.status)}`}>
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-warm-900">
                      {formatPrice(order.total)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-warm-500">
                      {formatDateTime(order.created_at)}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="btn btn-secondary btn-sm text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <span>Manage</span>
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

      <ToastViewport toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
