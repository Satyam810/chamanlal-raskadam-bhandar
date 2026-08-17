'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Save,
  KeyRound,
  UserCheck,
  UserX,
  ShieldAlert,
  AlertTriangle,
  Mail,
} from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import {
  updateAdminCustomerAction,
  sendCustomerPasswordResetAction,
  toggleCustomerBanAction,
  type AdminCustomerSummary,
} from '@/lib/supabase/admin-actions'

interface Props {
  customer: AdminCustomerSummary
}

export default function CustomerDetailClient({ customer }: Props) {
  const router = useRouter()
  const { toast } = useToast()

  const [fullName, setFullName] = useState(customer.full_name || '')
  const [phone, setPhone] = useState(customer.phone || '')
  const [address, setAddress] = useState(customer.address || '')
  const [role, setRole] = useState(customer.role)
  const [isSaving, setIsSaving] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [isTogglingBan, setIsTogglingBan] = useState(false)

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    const res = await updateAdminCustomerAction(customer.id, {
      full_name: fullName,
      phone: phone,
      address: address,
      role: role,
    })

    setIsSaving(false)

    if (res.success) {
      toast({
        title: 'Customer Updated',
        description: 'Customer profile details saved successfully.',
        type: 'success',
      })
      router.refresh()
    } else {
      toast({
        title: 'Update Failed',
        description: res.error || 'Failed to update customer profile.',
        type: 'error',
      })
    }
  }

  const handlePasswordReset = async () => {
    if (!customer.email) {
      toast({
        title: 'No Email Available',
        description: 'Cannot send password reset without a registered email.',
        type: 'error',
      })
      return
    }

    setIsResetting(true)
    const res = await sendCustomerPasswordResetAction(customer.email)
    setIsResetting(false)

    if (res.success) {
      toast({
        title: 'Reset Email Sent',
        description: res.message || 'Password reset email dispatched safely.',
        type: 'success',
      })
    } else {
      toast({
        title: 'Reset Failed',
        description: res.error || 'Failed to dispatch reset email.',
        type: 'error',
      })
    }
  }

  const handleToggleBan = async () => {
    const nextBan = !customer.is_banned
    const confirmText = nextBan
      ? 'Are you sure you want to disable this customer account? They will not be able to log in, but their historical orders will remain completely preserved.'
      : 'Are you sure you want to re-enable this customer account?'

    if (!window.confirm(confirmText)) return

    setIsTogglingBan(true)
    const res = await toggleCustomerBanAction(customer.id, nextBan)
    setIsTogglingBan(false)

    if (res.success) {
      toast({
        title: nextBan ? 'Account Disabled' : 'Account Re-enabled',
        description: nextBan
          ? 'Customer access revoked. Orders preserved.'
          : 'Customer account access restored.',
        type: 'info',
      })
      router.refresh()
    } else {
      toast({
        title: 'Action Failed',
        description: res.error || 'Could not change account status.',
        type: 'error',
      })
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Edit Profile Form */}
      <div className="lg:col-span-2 bg-surface rounded-2xl border border-border p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold text-warm-900 border-b border-border pb-3 mb-5">
          Account Profile Information
        </h2>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label" htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="form-input text-sm bg-cream-50 focus:bg-white"
                placeholder="Customer full name"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="form-input text-sm bg-cream-50 focus:bg-white"
                placeholder="Mobile number"
              />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="email">Email Address (Managed via Auth)</label>
            <input
              id="email"
              type="email"
              disabled
              value={customer.email || 'No email attached'}
              className="form-input text-sm bg-cream-100/70 text-warm-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="form-label" htmlFor="address">Default Delivery Address</label>
            <textarea
              id="address"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="form-input text-sm bg-cream-50 focus:bg-white"
              placeholder="Delivery destination address"
            />
          </div>

          <div>
            <label className="form-label" htmlFor="role">User Role & Privilege Level</label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="form-input text-sm bg-cream-50 focus:bg-white"
            >
              <option value="customer">Customer (Standard storefront access)</option>
              <option value="staff">Staff (Operational order & inventory access)</option>
              <option value="manager">Manager (Store operations & customer management)</option>
              <option value="owner">Owner (Full system administrative privileges)</option>
            </select>
            <p className="text-[11px] text-warm-400 mt-1">
              Note: Assigning administrative roles requires Owner privileges.
            </p>
          </div>

          <div className="pt-4 border-t border-border flex justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-primary btn-sm px-5 gap-2 shadow-brand font-semibold text-xs h-10"
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save size={14} /> Save Profile Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Administrative Security Actions */}
      <div className="space-y-6">
        <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm space-y-4">
          <h2 className="font-display text-base font-bold text-warm-900 border-b border-border pb-3">
            Security & Access Actions
          </h2>

          <div className="p-3.5 bg-cream-50/70 rounded-xl border border-border/80 text-xs text-warm-600 space-y-1">
            <p className="font-bold text-warm-900 flex items-center gap-1.5">
              <ShieldAlert size={14} className="text-brand" /> Password Protection Policy
            </p>
            <p>
              Passwords are encrypted and inaccessible for privacy and security. You can trigger a password reset link to the customer&apos;s registered email.
            </p>
          </div>

          <button
            onClick={handlePasswordReset}
            disabled={isResetting || !customer.email}
            className="btn btn-secondary w-full text-xs font-semibold h-10 justify-center gap-2"
          >
            <KeyRound size={14} className={isResetting ? 'animate-spin' : ''} />
            <span>{isResetting ? 'Sending Reset...' : 'Send Password Reset Email'}</span>
          </button>

          <div className="border-t border-border pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-warm-400 mb-2">
              Account Status Control
            </h3>
            {customer.is_banned ? (
              <button
                onClick={handleToggleBan}
                disabled={isTogglingBan}
                className="btn btn-secondary w-full text-xs font-semibold text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 h-10 justify-center gap-2"
              >
                <UserCheck size={14} />
                <span>{isTogglingBan ? 'Processing...' : 'Re-enable Account'}</span>
              </button>
            ) : (
              <button
                onClick={handleToggleBan}
                disabled={isTogglingBan}
                className="btn btn-secondary w-full text-xs font-semibold text-red-600 hover:bg-red-50 hover:border-red-300 h-10 justify-center gap-2"
              >
                <UserX size={14} />
                <span>{isTogglingBan ? 'Processing...' : 'Disable Account Access'}</span>
              </button>
            )}
            <p className="text-[11px] text-warm-400 mt-2">
              Disabling an account revokes login access while safeguarding all previous financial orders and history.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
