'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Search, ShoppingBag, Eye, Clock, PackageCheck, CheckCircle2, ChevronRight, Calendar, X } from 'lucide-react'
import { formatDateTime, getOrderStatusLabel, getOrderStatusColor, getISTDateRange, type OrderDatePeriod } from '@/lib/utils'
import type { Order, OrderStatus } from '@/types'
import { getAdminOrders, updateAdminOrderStatusAction } from '@/lib/supabase/admin-actions'
import { createClient } from '@/lib/supabase/client'
import { useToast, ToastViewport } from '@/components/admin/Toast'

// ----------------------------------------------------------
// Status filter tabs & Date periods
// ----------------------------------------------------------

const STATUS_TABS: { label: string; value: OrderStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'New', value: 'new' },
  { label: 'Preparing', value: 'preparing' },
  { label: 'Ready', value: 'ready' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
]

const DATE_PERIODS: { label: string; value: OrderDatePeriod }[] = [
  { label: 'All Time', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'This Week', value: 'this_week' },
  { label: 'This Month', value: 'this_month' },
  { label: 'Custom', value: 'custom' },
]

// ----------------------------------------------------------
// Orders page
// ----------------------------------------------------------

export default function AdminOrdersPage() {
  const { toasts, toast, removeToast } = useToast()
  const [orders, setOrders] = useState<Order[]>([])
  const [activeTab, setActiveTab] = useState<OrderStatus | 'all'>('all')
  const [datePeriod, setDatePeriod] = useState<OrderDatePeriod>('all')
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [updatingOrderIds, setUpdatingOrderIds] = useState<Set<string>>(new Set())
  const ordersRef = useRef<Order[]>([])

  useEffect(() => {
    ordersRef.current = orders
  }, [orders])

  // Derive active date ISO bounds for server query and realtime validation
  const { startISO, endISO } = useMemo(() => {
    return getISTDateRange(datePeriod, customStartDate, customEndDate)
  }, [datePeriod, customStartDate, customEndDate])

  useEffect(() => {
    let isMounted = true

    async function loadOrders(silent = false) {
      if (!silent) setIsLoading(true)
      const data = await getAdminOrders({
        startDate: startISO,
        endDate: endISO,
      })
      if (isMounted) {
        setOrders(data)
        if (!silent) setIsLoading(false)
      }
    }
    loadOrders()

    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        getAdminOrders({ startDate: startISO, endDate: endISO }).then(
          (d) => isMounted && setOrders(d)
        )
      }
    }, 8000)

    const onFocus = () =>
      getAdminOrders({ startDate: startISO, endDate: endISO }).then(
        (d) => isMounted && setOrders(d)
      )
    window.addEventListener('focus', onFocus)

    const supabase = createClient()
    const channel = supabase
      .channel(`admin-orders-realtime-${datePeriod}-${startISO || 'all'}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          if (!isMounted) return

          if (payload.eventType === 'INSERT' && payload.new) {
            const newOrder = payload.new as Order
            const createdAt = newOrder.created_at
            // Check if new order belongs to active date filter period
            const inDateRange =
              (!startISO || createdAt >= startISO) && (!endISO || createdAt <= endISO)

            if (inDateRange) {
              setOrders((prev) => [
                newOrder,
                ...prev.filter((o) => o.id !== newOrder.id),
              ])
            }
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            const updated = payload.new as Order
            setOrders((prev) =>
              prev.map((o) => (o.id === updated.id ? { ...o, ...updated } : o))
            )
          }
        }
      )
      .subscribe()

    return () => {
      isMounted = false
      clearInterval(interval)
      window.removeEventListener('focus', onFocus)
      supabase.removeChannel(channel)
    }
  }, [startISO, endISO, datePeriod])

  async function handleQuickAction(orderId: string, nextStatus: string) {
    if (updatingOrderIds.has(orderId)) return

    const prevOrder = ordersRef.current.find((o) => o.id === orderId)
    if (!prevOrder) return

    // 1. Mark this specific order as updating in Set
    setUpdatingOrderIds((prev) => new Set(prev).add(orderId))

    // 2. Instant Optimistic UI Update (0ms delay)
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus as OrderStatus } : o))
    )

    try {
      const res = await updateAdminOrderStatusAction(orderId, nextStatus)
      if (res.success) {
        toast.success(
          'Order Updated',
          `Order #${prevOrder.order_number} marked as ${getOrderStatusLabel(nextStatus as OrderStatus).toUpperCase()}`
        )
      } else {
        toast.error('Update Failed', res.error || 'Could not update order status.')
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? prevOrder : o))
        )
      }
    } catch (err: any) {
      toast.error('Network Error', err?.message || 'Could not reach server.')
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? prevOrder : o))
      )
    } finally {
      setUpdatingOrderIds((prev) => {
        const next = new Set(prev)
        next.delete(orderId)
        return next
      })
    }
  }

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      if (activeTab !== 'all') {
        if (activeTab === 'preparing') {
          if (order.status !== 'preparing' && order.status !== 'confirmed') return false
        } else if (order.status !== activeTab) {
          return false
        }
      }

      if (search.trim()) {
        const q = search.toLowerCase()
        const matchNum = order.order_number.toLowerCase().includes(q)
        const matchName = order.customer_name.toLowerCase().includes(q)
        const matchPhone = order.customer_phone.includes(q)
        if (!matchNum && !matchName && !matchPhone) return false
      }

      return true
    })
  }, [orders, activeTab, search])

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = { all: orders.length }
    for (const o of orders) {
      const s = o.status === 'confirmed' ? 'preparing' : o.status
      counts[s] = (counts[s] || 0) + 1
    }
    return counts
  }, [orders])

  return (
    <div className="admin-page-container" style={{ padding: '1.5rem' }}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--color-warm-dark)' }}>
          All Orders
        </h1>
      </div>

      <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem' }}>
        {/* Date Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-border/70 mb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-warm-500 mr-1.5 flex items-center gap-1">
            <Calendar size={13} className="text-warm-400" />
            <span>Period:</span>
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {DATE_PERIODS.map((period) => {
              const isSelected = datePeriod === period.value
              return (
                <button
                  key={period.value}
                  type="button"
                  onClick={() => setDatePeriod(period.value)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-warm-900 text-white font-semibold shadow-2xs'
                      : 'bg-cream-100/80 hover:bg-cream-200 text-warm-700'
                  }`}
                >
                  {period.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Custom Date Range Picker */}
        {datePeriod === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 p-2.5 bg-cream-50/80 border border-amber-200/70 rounded-lg mb-3 text-xs animate-fade-in">
            <div className="flex items-center gap-2">
              <span className="text-warm-600 font-medium">From:</span>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="form-input py-1 px-2 text-xs bg-white rounded border border-border"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-warm-600 font-medium">To:</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="form-input py-1 px-2 text-xs bg-white rounded border border-border"
              />
            </div>
            {(customStartDate || customEndDate) && (
              <button
                type="button"
                onClick={() => {
                  setCustomStartDate('')
                  setCustomEndDate('')
                }}
                className="text-xs text-warm-500 hover:text-brand font-medium flex items-center gap-1 ml-auto"
              >
                <X size={12} />
                <span>Clear dates</span>
              </button>
            )}
          </div>
        )}

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none" role="tablist">
          {STATUS_TABS.map((tab) => {
            const count = tabCounts[tab.value] || 0
            const isActive = activeTab === tab.value
            return (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-brand text-white shadow-xs'
                    : 'bg-surface hover:bg-cream-100 text-warm-700 border border-border'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${isActive ? 'bg-white/20 text-white' : 'bg-cream-200 text-warm-600'}`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Search Bar */}
        <div style={{ position: 'relative', marginTop: '1rem' }} className="w-full sm:max-w-[380px]">
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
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

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
          <ShoppingBag size={40} style={{ margin: '0 auto 1rem', opacity: 0.25 }} />
          <p style={{ fontWeight: 600, fontSize: '1.0625rem', marginBottom: 4 }}>No orders found</p>
        </div>
      ) : (
        <>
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
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id}>
                    <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8125rem', fontWeight: 500 }}>{order.order_number}</span></td>
                    <td style={{ fontWeight: 500 }}>{order.customer_name}</td>
                    <td style={{ color: 'var(--color-text-muted)' }}>{order.customer_phone}</td>
                    <td><span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>{order.fulfillment_type}</span></td>
                    <td><span className={`badge ${getOrderStatusColor(order.status)}`}>{getOrderStatusLabel(order.status)}</span></td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>{formatDateTime(order.created_at)}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {order.status === 'new' && (
                          <button
                            type="button"
                            disabled={updatingOrderIds.has(order.id)}
                            onClick={() => handleQuickAction(order.id, 'preparing')}
                            className="btn btn-sm bg-brand text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {updatingOrderIds.has(order.id) ? (
                              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                              <Clock size={13} />
                            )}
                            <span>Accept</span>
                          </button>
                        )}
                        {(order.status === 'confirmed' || order.status === 'preparing') && (
                          <button
                            type="button"
                            disabled={updatingOrderIds.has(order.id)}
                            onClick={() => handleQuickAction(order.id, 'ready')}
                            className="btn btn-sm bg-purple-600 text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {updatingOrderIds.has(order.id) ? (
                              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                              <PackageCheck size={13} />
                            )}
                            <span>Ready</span>
                          </button>
                        )}
                        {order.status === 'ready' && (
                          <button
                            type="button"
                            disabled={updatingOrderIds.has(order.id)}
                            onClick={() => handleQuickAction(order.id, 'completed')}
                            className="btn btn-sm bg-emerald-600 text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {updatingOrderIds.has(order.id) ? (
                              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                              <CheckCircle2 size={13} />
                            )}
                            <span>Hand Over</span>
                          </button>
                        )}
                        <Link href={`/admin/orders/${order.id}`} className="btn btn-secondary btn-sm text-xs flex items-center">
                          Manage <ChevronRight size={13} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden flex flex-col gap-4">
            {filtered.map((order) => (
              <div key={order.id} className="card p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <div className="font-mono text-sm font-bold text-warm-900">{order.order_number}</div>
                    <div className="text-xs text-text-muted">{formatDateTime(order.created_at)}</div>
                  </div>
                  <span className={`badge ${getOrderStatusColor(order.status)}`}>{getOrderStatusLabel(order.status)}</span>
                </div>
                <div className="flex justify-between items-center bg-cream-50 p-3 rounded-lg border border-border">
                  <div>
                    <div className="font-semibold text-warm-900 text-sm">{order.customer_name}</div>
                    <div className="text-xs text-warm-600">{order.customer_phone}</div>
                  </div>
                  <span className="badge badge-neutral capitalize text-xs">{order.fulfillment_type}</span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  {order.status === 'new' && (
                    <button
                      type="button"
                      disabled={updatingOrderIds.has(order.id)}
                      onClick={() => handleQuickAction(order.id, 'preparing')}
                      className="btn btn-sm bg-brand text-white flex-1 py-2 flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {updatingOrderIds.has(order.id) ? (
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Clock size={13} />
                      )}
                      <span>Accept</span>
                    </button>
                  )}
                  {(order.status === 'confirmed' || order.status === 'preparing') && (
                    <button
                      type="button"
                      disabled={updatingOrderIds.has(order.id)}
                      onClick={() => handleQuickAction(order.id, 'ready')}
                      className="btn btn-sm bg-purple-600 text-white flex-1 py-2 flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {updatingOrderIds.has(order.id) ? (
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <PackageCheck size={13} />
                      )}
                      <span>Ready</span>
                    </button>
                  )}
                  {order.status === 'ready' && (
                    <button
                      type="button"
                      disabled={updatingOrderIds.has(order.id)}
                      onClick={() => handleQuickAction(order.id, 'completed')}
                      className="btn btn-sm bg-emerald-600 text-white flex-1 py-2 flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {updatingOrderIds.has(order.id) ? (
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <CheckCircle2 size={13} />
                      )}
                      <span>Hand Over</span>
                    </button>
                  )}
                  <Link href={`/admin/orders/${order.id}`} className="btn btn-secondary btn-sm py-2 px-3">Details</Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <ToastViewport toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
