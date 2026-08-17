'use client'

import Link from 'next/link'
import { motion, useReducedMotion, type Variants } from 'framer-motion'
import {
  User,
  ShoppingBag,
  Package,
  Clock,
  ArrowRight,
  ChevronRight,
  Sparkles,
  Phone,
  CheckCircle2,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react'
import type { Order, Profile } from '@/types'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import CustomerLogoutButton from './CustomerLogoutButton'

interface AccountDashboardClientProps {
  user: { id: string; email?: string }
  profile: Profile | null
  orders: Order[]
}

export default function AccountDashboardClient({
  user,
  profile,
  orders,
}: AccountDashboardClientProps) {
  const shouldReduceMotion = useReducedMotion()

  const displayName =
    profile?.full_name ||
    user.email?.split('@')[0] ||
    'Valued Customer'

  const isStaffUser =
    profile?.role && ['owner', 'manager', 'staff'].includes(profile.role)

  const activeOrders = orders.filter(
    (o) => o.status !== 'completed' && o.status !== 'cancelled'
  )
  const recentOrders = orders.slice(0, 3)

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.08,
        delayChildren: shouldReduceMotion ? 0 : 0.05,
      },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  }

  return (
    <motion.div
      className="container-main section-padding max-w-5xl space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* ── 1. Role-Aware Admin Privileges Alert ── */}
      {isStaffUser && (
        <motion.div
          variants={itemVariants}
          className="p-4 sm:p-5 bg-gradient-to-r from-amber-500/10 via-saffron-100/60 to-amber-500/10 border border-amber-200/90 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 bg-brand text-white text-xs font-bold uppercase rounded-lg tracking-wider shadow-2xs">
              {profile?.role}
            </span>
            <div>
              <p className="text-sm font-bold text-warm-900 leading-tight">
                Store Administrator Privileges Active
              </p>
              <p className="text-xs text-warm-600">
                You can manage live sweet catalog, shop opening hours, and incoming orders.
              </p>
            </div>
          </div>
          <Link
            href="/admin"
            className="btn btn-primary btn-sm self-start sm:self-auto gap-1.5 shadow-brand text-xs font-semibold rounded-xl shrink-0"
          >
            <span>Admin Management Portal</span>
            <ArrowUpRight size={14} />
          </Link>
        </motion.div>
      )}

      {/* ── 2. Hero Profile Card (SaaS Glassmorphism) ── */}
      <motion.div
        variants={itemVariants}
        className="relative overflow-hidden bg-white/95 backdrop-blur-md rounded-3xl border border-amber-100/90 ring-1 ring-amber-100/40 p-6 sm:p-8 shadow-md"
      >
        {/* Subtle Ambient Glow */}
        <div
          className="absolute top-0 right-0 w-72 h-72 bg-saffron-100/40 rounded-full blur-3xl pointer-events-none -z-10"
          aria-hidden="true"
        />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4 sm:gap-5">
            {/* Avatar Shield */}
            <div className="relative group">
              <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-gradient-to-br from-saffron-100 via-amber-100 to-saffron-200 border-2 border-saffron-300 flex items-center justify-center text-brand font-display text-2xl sm:text-3xl font-bold shadow-xs">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <span
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white"
                title="Active Customer Session"
              >
                <CheckCircle2 size={12} strokeWidth={3} />
              </span>
            </div>

            {/* Profile Info */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-warm-900 leading-tight">
                  Namaste, {displayName}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-saffron-50 border border-saffron-200 text-brand text-[10px] font-bold uppercase tracking-wider">
                  <ShieldCheck size={11} /> Verified Customer
                </span>
              </div>

              <p className="text-warm-500 text-xs sm:text-sm font-medium">{user.email}</p>

              {profile?.phone && (
                <p className="text-warm-600 text-xs flex items-center gap-1.5 font-medium pt-0.5">
                  <Phone size={12} className="text-brand" /> +91 {profile.phone}
                </p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Link
              href="/account/profile"
              className="btn btn-secondary btn-sm h-10 px-4 rounded-xl flex-1 md:flex-initial text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <User size={15} />
              <span>Edit Profile</span>
            </Link>
            <CustomerLogoutButton />
          </div>
        </div>
      </motion.div>

      {/* ── 3. Interactive Metric Summary Pods ── */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        {/* Pod 1: Total Orders */}
        <motion.div
          whileHover={shouldReduceMotion ? {} : { y: -3 }}
          className="bg-white/90 rounded-2xl border border-amber-100/90 ring-1 ring-amber-50 p-5 sm:p-6 flex items-center gap-4.5 shadow-xs transition-shadow hover:shadow-md"
        >
          <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-saffron-50 to-amber-100 border border-saffron-200 flex items-center justify-center text-brand shrink-0 shadow-2xs">
            <Package size={24} />
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-display font-bold text-warm-900 leading-tight block">
              {orders.length}
            </span>
            <span className="text-xs text-warm-600 font-semibold block mt-0.5">
              Total Orders Placed
            </span>
          </div>
        </motion.div>

        {/* Pod 2: Active Orders with Live Pulse */}
        <motion.div
          whileHover={shouldReduceMotion ? {} : { y: -3 }}
          className="bg-white/90 rounded-2xl border border-amber-100/90 ring-1 ring-amber-50 p-5 sm:p-6 flex items-center gap-4.5 shadow-xs transition-shadow hover:shadow-md"
        >
          <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-100 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0 shadow-2xs relative">
            <Clock size={24} />
            {activeOrders.length > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl sm:text-3xl font-display font-bold text-warm-900 leading-tight">
                {activeOrders.length}
              </span>
              {activeOrders.length > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                  In Progress
                </span>
              )}
            </div>
            <span className="text-xs text-warm-600 font-semibold block mt-0.5">
              Active Orders
            </span>
          </div>
        </motion.div>

        {/* Pod 3: Explore Menu CTA */}
        <motion.div
          whileHover={shouldReduceMotion ? {} : { y: -3 }}
          className="rounded-2xl bg-gradient-to-br from-brand via-amber-600 to-brand text-white p-5 sm:p-6 flex items-center justify-between group shadow-brand transition-all hover:shadow-lg relative overflow-hidden"
        >
          <div className="space-y-1 relative z-10">
            <span className="font-display font-bold text-lg sm:text-xl block leading-tight">
              Order Sweets
            </span>
            <span className="text-xs text-amber-100 block font-medium">
              Fresh daily batches ready
            </span>
          </div>
          <Link
            href="/menu"
            className="w-10 h-10 rounded-xl bg-white/20 hover:bg-white text-white hover:text-brand flex items-center justify-center shrink-0 transition-colors relative z-10"
            aria-label="Go to Sweets Menu"
          >
            <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>
      </motion.div>

      {/* ── 4. Recent Orders Section ── */}
      <motion.div
        variants={itemVariants}
        className="bg-white/95 rounded-3xl border border-amber-100/90 ring-1 ring-amber-50 overflow-hidden shadow-sm"
      >
        <div className="p-5 sm:p-6 border-b border-amber-100/70 flex items-center justify-between bg-cream-50/40">
          <div>
            <h2 className="font-display text-xl font-bold text-warm-900">Recent Orders</h2>
            <p className="text-warm-500 text-xs mt-0.5">
              Track live sweet preparation status or reorder previous selections
            </p>
          </div>
          {orders.length > 0 && (
            <Link
              href="/account/orders"
              className="text-xs sm:text-sm font-bold text-brand hover:text-brand-dark transition-colors inline-flex items-center gap-1"
            >
              <span>View All ({orders.length})</span>
              <ChevronRight size={15} />
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="p-10 sm:p-14 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-saffron-50 border border-saffron-200 flex items-center justify-center text-brand mx-auto shadow-2xs">
              <ShoppingBag size={28} />
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <h3 className="font-display font-bold text-warm-900 text-lg">No orders placed yet</h3>
              <p className="text-warm-500 text-xs sm:text-sm leading-relaxed">
                When you order our signature Raskadam or celebration sweets, you can track them here in real time.
              </p>
            </div>
            <Link
              href="/menu"
              className="btn btn-primary btn-md h-11 px-6 rounded-xl shadow-brand text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
            >
              <Sparkles size={15} />
              <span>Browse Sweets Menu</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-amber-100/60">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-cream-50/40 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-warm-900 text-base font-mono">
                      {order.order_number}
                    </span>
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
                    <span className="text-xs text-warm-500 font-medium capitalize bg-cream-100 px-2 py-0.5 rounded-md">
                      {order.fulfillment_type}
                    </span>
                  </div>
                  <p className="text-xs text-warm-500 font-medium">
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

                <div className="flex items-center justify-between sm:justify-end gap-5 border-t sm:border-t-0 pt-3 sm:pt-0 border-amber-100/60">
                  <div className="text-left sm:text-right">
                    <span className="text-[11px] text-warm-400 block font-medium">Total Amount</span>
                    <span className="font-bold text-warm-900 text-base">{formatPrice(order.total)}</span>
                  </div>
                  <Link
                    href={`/account/orders/${order.id}`}
                    className="btn btn-secondary btn-sm h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <span>View Details</span>
                    <ChevronRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* ── 5. Quick Navigation Action Cards ── */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/account/orders"
          className="bg-white/95 rounded-2xl border border-amber-100/90 ring-1 ring-amber-50 p-5 hover:border-brand/50 hover:shadow-md transition-all group flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-saffron-50 border border-saffron-200 flex items-center justify-center text-brand shrink-0 group-hover:scale-105 transition-transform">
              <ShoppingBag size={20} />
            </div>
            <div>
              <h3 className="font-bold text-warm-900 text-sm group-hover:text-brand transition-colors">
                My Orders History
              </h3>
              <p className="text-warm-500 text-xs">View all previous orders, invoices, and reorder</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-warm-400 group-hover:translate-x-1 group-hover:text-brand transition-all" />
        </Link>

        <Link
          href="/account/profile"
          className="bg-white/95 rounded-2xl border border-amber-100/90 ring-1 ring-amber-50 p-5 hover:border-brand/50 hover:shadow-md transition-all group flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-saffron-50 border border-saffron-200 flex items-center justify-center text-brand shrink-0 group-hover:scale-105 transition-transform">
              <User size={20} />
            </div>
            <div>
              <h3 className="font-bold text-warm-900 text-sm group-hover:text-brand transition-colors">
                Profile & Delivery Address
              </h3>
              <p className="text-warm-500 text-xs">Manage your name, phone number, and delivery address</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-warm-400 group-hover:translate-x-1 group-hover:text-brand transition-all" />
        </Link>
      </motion.div>
    </motion.div>
  )
}
