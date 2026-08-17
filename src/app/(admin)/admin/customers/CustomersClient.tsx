'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Search,
  Filter,
  User,
  ShoppingBag,
  ChevronRight,
  Shield,
  Clock,
  Phone,
  Mail,
  UserCheck,
  UserX,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/lib/utils'
import type { AdminCustomerSummary } from '@/lib/supabase/admin-actions'

interface Props {
  initialCustomers: AdminCustomerSummary[]
}

export default function CustomersClient({ initialCustomers }: Props) {
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filtered = initialCustomers.filter((c) => {
    const matchesSearch =
      (c.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.phone || '').includes(searchTerm)

    const matchesRole = roleFilter === 'all' || c.role === roleFilter
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && !c.is_banned) ||
      (statusFilter === 'disabled' && c.is_banned)

    return matchesSearch && matchesRole && matchesStatus
  })

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="bg-surface p-4 rounded-xl border border-border flex flex-col sm:flex-row gap-3 items-center justify-between shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="form-input pl-9 text-sm bg-cream-50 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="form-input text-xs h-10 w-full sm:w-36 bg-cream-50"
            aria-label="Filter by role"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customer</option>
            <option value="staff">Staff</option>
            <option value="manager">Manager</option>
            <option value="owner">Owner</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-input text-xs h-10 w-full sm:w-36 bg-cream-50"
            aria-label="Filter by status"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-full bg-cream-100 flex items-center justify-center text-warm-400 mx-auto mb-3">
              <User size={28} />
            </div>
            <h3 className="font-bold text-warm-900 text-base mb-1">No customers found</h3>
            <p className="text-warm-500 text-xs max-w-sm mx-auto">
              No registered profiles match your current search or filter criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-cream-50/60 text-[11px] font-bold uppercase tracking-wider text-warm-500">
                  <th className="py-3.5 px-4 sm:px-6">Customer</th>
                  <th className="py-3.5 px-4">Contact</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Orders</th>
                  <th className="py-3.5 px-4 text-right">Total Spent</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-warm-800">
                {filtered.map((cust) => {
                  const roleBadgeVariant =
                    cust.role === 'owner'
                      ? 'brand'
                      : cust.role === 'manager'
                      ? 'info'
                      : cust.role === 'staff'
                      ? 'warning'
                      : 'neutral'

                  return (
                    <tr key={cust.id} className="hover:bg-cream-50/40 transition-colors">
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-saffron-100 border border-saffron-200 flex items-center justify-center text-brand font-bold font-display shrink-0">
                            {(cust.full_name || cust.email || 'C').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-warm-900 block leading-snug">
                              {cust.full_name || 'Anonymous User'}
                            </span>
                            <span className="text-xs text-warm-400">
                              Joined{' '}
                              {new Date(cust.created_at).toLocaleDateString('en-IN', {
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="space-y-0.5">
                          {cust.email && (
                            <span className="text-xs text-warm-700 flex items-center gap-1.5 truncate max-w-[200px]">
                              <Mail size={12} className="text-warm-400 shrink-0" />
                              {cust.email}
                            </span>
                          )}
                          {cust.phone ? (
                            <span className="text-xs text-warm-600 flex items-center gap-1.5">
                              <Phone size={12} className="text-warm-400 shrink-0" />
                              {cust.phone}
                            </span>
                          ) : (
                            <span className="text-[11px] text-warm-400 italic">No phone</span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <Badge variant={roleBadgeVariant}>{cust.role.toUpperCase()}</Badge>
                      </td>

                      <td className="py-4 px-4">
                        {cust.is_banned ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-200">
                            <UserX size={12} /> Disabled
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            <UserCheck size={12} /> Active
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-center font-semibold text-warm-900">
                        {cust.orders_count}
                      </td>

                      <td className="py-4 px-4 text-right font-bold text-warm-900">
                        {formatPrice(cust.total_spent)}
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-right">
                        <Link
                          href={`/admin/customers/${cust.id}`}
                          className="btn btn-secondary btn-sm inline-flex items-center gap-1 font-semibold text-xs"
                        >
                          <span>Manage</span>
                          <ChevronRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
