'use client'

import { useState, useEffect } from 'react'
import { Clock, Save } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { getDayName } from '@/lib/utils'
import type { BusinessHour } from '@/types'
import {
  getAdminBusinessHours,
  updateBusinessHoursAction,
} from '@/lib/supabase/admin-actions'

export default function AdminOpeningHoursPage() {
  const { toast } = useToast()
  const [hours, setHours] = useState<BusinessHour[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function loadHours() {
      setIsLoading(true)
      const data = await getAdminBusinessHours()
      setHours(data)
      setIsLoading(false)
    }
    loadHours()
  }, [])

  const handleToggleDay = (day_of_week: number) => {
    setHours((prev) =>
      prev.map((h) =>
        h.day_of_week === day_of_week
          ? {
              ...h,
              is_open: !h.is_open,
              open_time: !h.is_open ? h.open_time || '08:00' : null,
              close_time: !h.is_open ? h.close_time || '21:00' : null,
            }
          : h
      )
    )
  }

  const handleTimeChange = (
    day_of_week: number,
    field: 'open_time' | 'close_time',
    value: string
  ) => {
    setHours((prev) =>
      prev.map((h) => (h.day_of_week === day_of_week ? { ...h, [field]: value } : h))
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const res = await updateBusinessHoursAction(hours)
    if (res.success) {
      toast({
        title: 'Hours Saved',
        description: 'Shop opening hours updated successfully.',
        type: 'success',
      })
    } else {
      toast({
        title: 'Save Failed',
        description: res.error || 'Could not save opening hours.',
        type: 'error',
      })
    }

    setIsSubmitting(false)
  }

  if (isLoading) {
    return <div className="p-8 text-center text-warm-500">Loading opening hours…</div>
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-display text-warm-900 mb-1">Opening Hours</h1>
          <p className="text-warm-500 text-sm">
            Set your weekly store schedule displayed to customers.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card divide-y divide-border">
          {hours.map((hour) => {
            const dayName = getDayName(hour.day_of_week)
            return (
              <div
                key={hour.day_of_week}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 w-40">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={hour.is_open}
                      onChange={() => handleToggleDay(hour.day_of_week)}
                    />
                    <div className="w-10 h-6 bg-warm-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand"></div>
                  </label>
                  <span className="font-semibold text-warm-900 text-sm">{dayName}</span>
                </div>

                <div className="flex items-center gap-3 flex-1 sm:justify-end">
                  {hour.is_open ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        className="form-input py-1.5 px-3 text-sm bg-white"
                        value={hour.open_time || '08:00'}
                        onChange={(e) =>
                          handleTimeChange(hour.day_of_week, 'open_time', e.target.value)
                        }
                      />
                      <span className="text-warm-400 text-sm font-medium">to</span>
                      <input
                        type="time"
                        className="form-input py-1.5 px-3 text-sm bg-white"
                        value={hour.close_time || '21:00'}
                        onChange={(e) =>
                          handleTimeChange(hour.day_of_week, 'close_time', e.target.value)
                        }
                      />
                    </div>
                  ) : (
                    <span className="text-sm font-medium text-warm-400 italic">
                      Closed
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary btn-lg shadow-brand min-w-[160px]"
          >
            <Save size={18} />
            {isSubmitting ? 'Saving…' : 'Save Hours'}
          </button>
        </div>
      </form>
    </div>
  )
}
