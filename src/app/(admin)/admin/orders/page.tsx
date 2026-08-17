'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { Search, ShoppingBag, Eye } from 'lucide-react'
import { formatDateTime, getOrderStatusLabel, getOrderStatusColor } from '@/lib/utils'
import type { Order, OrderStatus } from '@/types'
import { getAdminOrders } from '@/lib/supabase/admin-actions'

// ----------------------------------------------------------
// Status filter tabs
// ----------------------------------------------------------

const STATUS_TABS: { label: string; value: OrderStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'New', value: 'new' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Preparing', value: 'preparing' },
  { label: 'Ready', value: 'ready' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
]

// ----------------------------------------------------------
// Orders page
// ----------------------------------------------------------

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [activeTab, setActiveTab] = useState<OrderStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadOrders() {
      setIsLoading(true)
      const data = await getAdminOrders()
      setOrders(data)
      setIsLoading(false)
    }
    loadOrders()
  }, [])

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus = activeTab === 'all' || order.status === activeTab
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        order.order_number.toLowerCase().includes(q) ||
        order.customer_name.toLowerCase().includes(q) ||
        order.customer_phone.includes(q)
      return matchesStatus && matchesSearch
    })
  }, [orders, activeTab, search])

  return (
    <div className="page-enter" style={{ padding: '1.5rem' }}>
      {/* Header row */}
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.5rem',
            color: 'var(--color-warm-dark)',
          }}
        >
          All Orders
        </h1>
      </div>

      {/* Filter bar */}
      <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem' }}>
        {/* Status tabs */}
        <div
          className="flex gap-1 flex-wrap"
          style={{ marginBottom: '0.875rem' }}
          role="tablist"
          aria-label="Filter by status"
        >
          {STATUS_TABS.map((tab) => {
            const count =
              tab.value === 'all'
                ? orders.length
                : orders.filter((o) => o.status === tab.value).length
            const isActive = activeTab === tab.value
            return (
              <button
                key={tab.value}
                role="tab"
                aria-selected={isActive}
                className="btn btn-sm"
                style={{
                  background: isActive ? 'var(--color-brand)' : 'transparent',
                  color: isActive ? 'white' : 'var(--color-warm-600)',
                  border: isActive ? 'none' : '1px solid var(--color-border)',
                  fontWeight: isActive ? 600 : 400,
                }}
                onClick={() => setActiveTab(tab.value)}
              >
                {tab.label}
                <span
                  style={{
                    background: isActive ? 'hsl(0 0% 100% / 0.2)' : 'var(--color-cream-200)',
                    color: isActive ? 'white' : 'var(--color-warm-600)',
                    fontSize: '0.6875rem',
                    fontWeight: 600,
                    padding: '1px 6px',
                    borderRadius: 'var(--radius-full)',
                  }}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Search */}
        <div style={{ position: 'relative' }} className="w-full sm:max-w-[380px]">
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: '0.75rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="search"
            className="form-input"
            placeholder="Search by order # or customer name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '2.25rem' }}
          />
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div
          className="card"
          style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}
        >
          <ShoppingBag size={40} style={{ margin: '0 auto 1rem', opacity: 0.25 }} />
          <p style={{ fontWeight: 600, fontSize: '1.0625rem', marginBottom: 4 }}>
            No orders found
          </p>
          <p style={{ fontSize: '0.875rem' }}>
            {search ? 'Try adjusting your search or filter.' : 'Orders will appear here once customers place them.'}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="table-wrapper hidden md:block">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Fulfillment</th>
                  <th>Status</th>
                  <th>Placed At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.8125rem',
                          fontWeight: 500,
                        }}
                      >
                        {order.order_number}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{order.customer_name}</td>
                    <td style={{ color: 'var(--color-text-muted)' }}>{order.customer_phone}</td>
                    <td>
                      <span
                        className="badge badge-neutral"
                        style={{ textTransform: 'capitalize' }}
                      >
                        {order.fulfillment_type}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getOrderStatusColor(order.status)}`}>
                        {getOrderStatusLabel(order.status)}
                      </span>
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>
                      {formatDateTime(order.created_at)}
                    </td>
                    <td>
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="btn btn-ghost btn-sm"
                        style={{ gap: '0.375rem' }}
                      >
                        <Eye size={14} />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden flex flex-col gap-4">
            {filtered.map((order) => (
              <div key={order.id} className="card p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <div className="font-mono text-sm font-bold text-warm-900 mb-1">
                      {order.order_number}
                    </div>
                    <div className="text-xs text-text-muted">
                      {formatDateTime(order.created_at)}
                    </div>
                  </div>
                  <span className={`badge ${getOrderStatusColor(order.status)}`}>
                    {getOrderStatusLabel(order.status)}
                  </span>
                </div>
                
                <div className="flex justify-between items-center bg-cream-50 p-3 rounded-lg border border-border">
                  <div>
                    <div className="font-semibold text-warm-900 text-sm">{order.customer_name}</div>
                    <div className="text-xs text-warm-600 mt-0.5">{order.customer_phone}</div>
                  </div>
                  <span className="badge badge-neutral capitalize text-xs">
                    {order.fulfillment_type}
                  </span>
                </div>
                
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="btn btn-primary w-full shadow-sm mt-1"
                >
                  <Eye size={16} />
                  View Details
                </Link>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
