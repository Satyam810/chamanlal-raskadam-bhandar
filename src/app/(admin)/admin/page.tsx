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
} from 'lucide-react'
import { formatPrice, formatDateTime, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils'
import { useToast, ToastViewport } from '@/components/admin/Toast'
import type { ShopStatus, DashboardStats, Order, BusinessSettings } from '@/types'
import {
  getAdminDashboardStats,
  getAdminRecentOrders,
  getAdminBusinessSettings,
  updateShopStatusAction,
} from '@/lib/supabase/admin-actions'

// ----------------------------------------------------------
// Stat card component
// ----------------------------------------------------------

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ElementType
  iconColor: string
  iconBg: string
}

function StatCard({ label, value, icon: Icon, iconColor, iconBg }: StatCardProps) {
  return (
    <div className="card" style={{ padding: '1.25rem' }}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: 'var(--color-text-muted)',
              marginBottom: '0.5rem',
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontSize: '2rem',
              fontWeight: 700,
              fontFamily: 'var(--font-display)',
              color: 'var(--color-warm-dark)',
              lineHeight: 1,
            }}
          >
            {value}
          </div>
        </div>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 'var(--radius-md)',
            background: iconBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={20} style={{ color: iconColor }} />
        </div>
      </div>
    </div>
  )
}

// ----------------------------------------------------------
// Dashboard page
// ----------------------------------------------------------

export default function AdminDashboardPage() {
  const { toasts, toast, removeToast } = useToast()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [settings, setSettings] = useState<BusinessSettings | null>(null)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  useEffect(() => {
    async function loadData() {
      const [s, o, b] = await Promise.all([
        getAdminDashboardStats(),
        getAdminRecentOrders(5),
        getAdminBusinessSettings(),
      ])
      setStats(s)
      setRecentOrders(o)
      setSettings(b)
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
        'Status updated',
        `Shop status set to "${status.replace('_', ' ')}".`
      )
    } else {
      toast.error('Update Failed', res.error || 'Could not update status.')
    }
    setIsUpdatingStatus(false)
  }

  const shop_status = settings?.shop_status ?? 'open'

  const statCards = [
    {
      label: "Today's Orders",
      value: stats ? stats.today_orders : '—',
      icon: ShoppingBag,
      iconColor: 'hsl(210, 80%, 30%)',
      iconBg: 'hsl(210, 90%, 93%)',
    },
    {
      label: 'New Orders',
      value: stats ? stats.new_orders : '—',
      icon: Star,
      iconColor: 'hsl(30, 90%, 32%)',
      iconBg: 'hsl(38, 92%, 92%)',
    },
    {
      label: 'Preparing',
      value: stats ? stats.preparing_orders : '—',
      icon: Clock,
      iconColor: 'hsl(280, 60%, 32%)',
      iconBg: 'hsl(280, 72%, 93%)',
    },
    {
      label: 'Ready',
      value: stats ? stats.ready_orders : '—',
      icon: PackageCheck,
      iconColor: 'hsl(142, 60%, 26%)',
      iconBg: 'hsl(142, 72%, 92%)',
    },
    {
      label: 'Completed Today',
      value: stats ? stats.completed_today : '—',
      icon: CheckCircle2,
      iconColor: 'hsl(142, 50%, 24%)',
      iconBg: 'hsl(142, 60%, 92%)',
    },
    {
      label: "Today's Revenue",
      value: stats ? formatPrice(stats.today_revenue) : '—',
      icon: TrendingUp,
      iconColor: 'hsl(30, 88%, 38%)',
      iconBg: 'var(--color-saffron-100)',
    },
  ]

  return (
    <div className="page-enter" style={{ padding: '1.5rem' }}>
      {/* Stats grid */}
      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', marginBottom: '1.5rem' }}>
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        {/* Shop Status Control */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.0625rem',
              marginBottom: '1rem',
              color: 'var(--color-warm-dark)',
            }}
          >
            Shop Status
          </h2>

          {/* Current status */}
          <div className="flex items-center gap-3 mb-4">
            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Current:</span>
            <span
              className={`badge ${
                shop_status === 'open'
                  ? 'shop-open'
                  : shop_status === 'temporarily_closed'
                  ? 'shop-temporarily-closed'
                  : 'shop-closed'
              }`}
            >
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
              {shop_status === 'open'
                ? 'Open'
                : shop_status === 'temporarily_closed'
                ? 'Temporarily Closed'
                : 'Closed'}
            </span>
          </div>

          {/* Status buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              disabled={isUpdatingStatus}
              className="btn btn-sm"
              style={{ background: 'hsl(142, 60%, 92%)', color: 'hsl(142, 60%, 26%)', border: 'none' }}
              onClick={() => handleShopStatus('open')}
            >
              <CheckCircle2 size={14} />
              Open Shop
            </button>
            <button
              disabled={isUpdatingStatus}
              className="btn btn-sm"
              style={{ background: 'hsl(38, 92%, 92%)', color: 'hsl(30, 90%, 30%)', border: 'none' }}
              onClick={() => handleShopStatus('temporarily_closed')}
            >
              <Clock size={14} />
              Temp Close
            </button>
            <button
              disabled={isUpdatingStatus}
              className="btn btn-sm"
              style={{ background: 'hsl(0, 80%, 94%)', color: 'hsl(0, 72%, 38%)', border: 'none' }}
              onClick={() => handleShopStatus('closed')}
            >
              <XCircle size={14} />
              Close Shop
            </button>
          </div>

          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.875rem' }}>
            Status changes reflect immediately across public menu and checkout.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.0625rem',
              marginBottom: '1rem',
              color: 'var(--color-warm-dark)',
            }}
          >
            Quick Actions
          </h2>
          <div className="flex flex-col gap-2">
            <Link href="/admin/products/new" className="btn btn-primary btn-sm">
              <Plus size={16} />
              Add Product
            </Link>
            <Link href="/admin/orders" className="btn btn-secondary btn-sm">
              <Eye size={16} />
              View Orders
            </Link>
            <Link href="/admin/settings" className="btn btn-ghost btn-sm">
              <Settings size={16} />
              Business Settings
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div
          style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.0625rem', color: 'var(--color-warm-dark)' }}>
            Recent Orders
          </h2>
          <Link href="/admin/orders" className="btn btn-ghost btn-sm">
            View All
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <ShoppingBag size={36} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
            <p style={{ fontWeight: 500 }}>No orders yet</p>
            <p style={{ fontSize: '0.875rem', marginTop: 4 }}>
              Orders from customers will appear here.
            </p>
          </div>
        ) : (
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Fulfillment</th>
                  <th>Status</th>
                  <th>Placed At</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8125rem' }}>
                        {order.order_number}
                      </span>
                    </td>
                    <td>{order.customer_name}</td>
                    <td>
                      <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
                        {order.fulfillment_type}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getOrderStatusColor(order.status)}`}>
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem' }}>
                      {formatDateTime(order.created_at)}
                    </td>
                    <td>
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="btn btn-ghost btn-sm"
                        style={{ fontSize: '0.8125rem' }}
                      >
                        View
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
