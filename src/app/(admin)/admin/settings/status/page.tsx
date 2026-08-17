'use client'

import { useState, useEffect } from 'react'
import { CheckCircle2, Clock, XCircle, AlertTriangle, Plus, Trash2, Calendar } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import type { BusinessSettings, StoreClosure, ShopStatus } from '@/types'
import {
  getAdminBusinessSettings,
  updateShopStatusAction,
  getAdminStoreClosures,
  addStoreClosureAction,
  deleteStoreClosureAction,
} from '@/lib/supabase/admin-actions'

export default function AdminShopStatusPage() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<BusinessSettings | null>(null)
  const [closures, setClosures] = useState<StoreClosure[]>([])
  const [closureMessage, setClosureMessage] = useState('')
  const [newClosureDate, setNewClosureDate] = useState('')
  const [newClosureReason, setNewClosureReason] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  async function loadData() {
    setIsLoading(true)
    const [s, c] = await Promise.all([
      getAdminBusinessSettings(),
      getAdminStoreClosures(),
    ])
    setSettings(s)
    setClosureMessage(s.closure_message || '')
    setClosures(c)
    setIsLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleStatusChange = async (status: ShopStatus) => {
    setIsUpdatingStatus(true)
    const res = await updateShopStatusAction(status, closureMessage.trim() || null)
    if (res.success) {
      if (settings) {
        setSettings({ ...settings, shop_status: status, closure_message: closureMessage.trim() || null })
      }
      toast({
        title: 'Shop Status Updated',
        description: `Status changed to "${status.replace('_', ' ')}".`,
        type: 'success',
      })
    } else {
      toast({
        title: 'Update Failed',
        description: res.error || 'Failed to update shop status.',
        type: 'error',
      })
    }
    setIsUpdatingStatus(false)
  }

  const handleAddClosure = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newClosureDate) {
      toast({ title: 'Validation Error', description: 'Please select a date.', type: 'error' })
      return
    }

    const res = await addStoreClosureAction(newClosureDate, newClosureReason.trim() || undefined)
    if (res.success) {
      toast({
        title: 'Closure Scheduled',
        description: `Scheduled closure for ${newClosureDate}.`,
        type: 'success',
      })
      setNewClosureDate('')
      setNewClosureReason('')
      loadData()
    } else {
      toast({
        title: 'Error',
        description: res.error || 'Failed to add closure.',
        type: 'error',
      })
    }
  }

  const handleDeleteClosure = async (id: string) => {
    const res = await deleteStoreClosureAction(id)
    if (res.success) {
      setClosures((prev) => prev.filter((c) => c.id !== id))
      toast({
        title: 'Closure Removed',
        description: 'Scheduled closure deleted.',
        type: 'success',
      })
    } else {
      toast({ title: 'Error', description: 'Failed to delete closure.', type: 'error' })
    }
  }

  if (isLoading) {
    return <div className="p-8 text-center text-warm-500">Loading status settings…</div>
  }

  const shop_status = settings?.shop_status ?? 'open'

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-display text-warm-900 mb-1">Shop Status & Closures</h1>
        <p className="text-warm-500 text-sm">
          Control live order availability and announce planned holidays or maintenance.
        </p>
      </div>

      {/* Realtime Shop Status Card */}
      <div className="card p-6 space-y-6">
        <h2 className="text-lg font-bold text-warm-900 border-b border-border pb-2">
          Current Shop Availability
        </h2>

        <div className="flex items-center gap-4">
          <span className="text-sm text-warm-600 font-medium">Active Status:</span>
          <span
            className={`badge ${
              shop_status === 'open'
                ? 'shop-open'
                : shop_status === 'temporarily_closed'
                ? 'shop-temporarily-closed'
                : 'shop-closed'
            }`}
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor' }} />
            {shop_status === 'open'
              ? 'Open (Accepting Orders)'
              : shop_status === 'temporarily_closed'
              ? 'Temporarily Closed'
              : 'Closed'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            disabled={isUpdatingStatus}
            onClick={() => handleStatusChange('open')}
            className={`p-4 rounded-xl border-2 text-left flex flex-col gap-2 transition-all ${
              shop_status === 'open'
                ? 'border-green-600 bg-green-50 text-green-900'
                : 'border-border hover:border-warm-300 bg-white text-warm-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold">Open</span>
              <CheckCircle2 size={20} className={shop_status === 'open' ? 'text-green-600' : 'text-warm-300'} />
            </div>
            <p className="text-xs text-warm-600">Customers can browse and place orders normally.</p>
          </button>

          <button
            disabled={isUpdatingStatus}
            onClick={() => handleStatusChange('temporarily_closed')}
            className={`p-4 rounded-xl border-2 text-left flex flex-col gap-2 transition-all ${
              shop_status === 'temporarily_closed'
                ? 'border-amber-500 bg-amber-50 text-amber-900'
                : 'border-border hover:border-warm-300 bg-white text-warm-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold">Temp Closed</span>
              <Clock size={20} className={shop_status === 'temporarily_closed' ? 'text-amber-600' : 'text-warm-300'} />
            </div>
            <p className="text-xs text-warm-600">Pause orders during peak hours or lunch rush.</p>
          </button>

          <button
            disabled={isUpdatingStatus}
            onClick={() => handleStatusChange('closed')}
            className={`p-4 rounded-xl border-2 text-left flex flex-col gap-2 transition-all ${
              shop_status === 'closed'
                ? 'border-red-600 bg-red-50 text-red-900'
                : 'border-border hover:border-warm-300 bg-white text-warm-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold">Closed</span>
              <XCircle size={20} className={shop_status === 'closed' ? 'text-red-600' : 'text-warm-300'} />
            </div>
            <p className="text-xs text-warm-600">Stop all ordering and display closed notice banner.</p>
          </button>
        </div>

        <div>
          <label className="form-label" htmlFor="closure-msg">
            Customer Notice Message (Optional)
          </label>
          <textarea
            id="closure-msg"
            rows={2}
            className="form-input"
            placeholder="e.g. We are closed today for Diwali festival. Reopening tomorrow morning!"
            value={closureMessage}
            onChange={(e) => setClosureMessage(e.target.value)}
          />
          <p className="form-hint">Displayed prominently on the homepage and menu when closed.</p>
        </div>
      </div>

      {/* Scheduled Store Closures */}
      <div className="card p-6 space-y-6">
        <h2 className="text-lg font-bold text-warm-900 border-b border-border pb-2">
          Scheduled Store Holidays & Closures
        </h2>

        {/* Add closure form */}
        <form onSubmit={handleAddClosure} className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="w-full sm:w-48">
            <label className="form-label">Date *</label>
            <input
              type="date"
              required
              className="form-input"
              value={newClosureDate}
              onChange={(e) => setNewClosureDate(e.target.value)}
            />
          </div>
          <div className="flex-1 w-full">
            <label className="form-label">Reason / Occasion</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Holi Holiday, Annual Inventory"
              value={newClosureReason}
              onChange={(e) => setNewClosureReason(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary whitespace-nowrap h-11 w-full sm:w-auto">
            <Plus size={16} />
            Schedule Closure
          </button>
        </form>

        {/* Closures list */}
        <div className="border border-border rounded-lg overflow-hidden">
          {closures.length > 0 ? (
            <div className="divide-y divide-border">
              {closures.map((closure) => (
                <div
                  key={closure.id}
                  className="p-3.5 flex items-center justify-between gap-3 bg-white"
                >
                  <div className="flex items-center gap-3">
                    <Calendar size={18} className="text-brand shrink-0" />
                    <div>
                      <span className="font-semibold text-warm-900 text-sm">
                        {closure.closure_date}
                      </span>
                      {closure.reason && (
                        <span className="text-xs text-warm-500 ml-2">
                          — {closure.reason}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteClosure(closure.id)}
                    className="p-1.5 text-warm-400 hover:text-red-500 rounded transition-colors"
                    title="Remove closure"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-sm text-warm-500 bg-cream-50">
              No upcoming scheduled closures.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
