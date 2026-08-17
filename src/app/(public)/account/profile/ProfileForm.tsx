'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Phone, MapPin, Save, Check } from 'lucide-react'
import { updateCustomerProfileAction } from '@/lib/supabase/customer-actions'
import { useToast } from '@/components/ui/Toast'
import type { Profile } from '@/types'

interface ProfileFormProps {
  initialProfile: Profile | null
  email?: string
}

export default function ProfileForm({ initialProfile, email }: ProfileFormProps) {
  const router = useRouter()
  const { toast } = useToast()

  const [fullName, setFullName] = useState(initialProfile?.full_name || '')
  const [phone, setPhone] = useState(initialProfile?.phone || '')
  const [address, setAddress] = useState(initialProfile?.address || '')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const res = await updateCustomerProfileAction({
      full_name: fullName,
      phone: phone,
      address: address,
    })

    setIsLoading(false)

    if (res.success) {
      toast({
        title: 'Profile Updated',
        description: 'Your details have been saved successfully.',
        type: 'success',
      })
      router.refresh()
    } else {
      toast({
        title: 'Update Failed',
        description: res.error || 'Could not update profile.',
        type: 'error',
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
      <div className="space-y-4">
        <div>
          <label className="form-label" htmlFor="email">
            Email Address (Read-only)
          </label>
          <input
            id="email"
            type="email"
            disabled
            value={email || ''}
            className="form-input bg-cream-100/70 text-warm-500 cursor-not-allowed"
          />
        </div>

        <div>
          <label className="form-label" htmlFor="fullName">
            Full Name
          </label>
          <input
            id="fullName"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="form-input bg-cream-50 focus:bg-white"
            placeholder="Your full name"
          />
        </div>

        <div>
          <label className="form-label" htmlFor="phone">
            Primary Phone Number
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="form-input bg-cream-50 focus:bg-white"
            placeholder="10-digit mobile number for order updates"
          />
        </div>

        <div>
          <label className="form-label" htmlFor="address">
            Default Delivery Address (optional)
          </label>
          <textarea
            id="address"
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="form-input bg-cream-50 focus:bg-white"
            placeholder="House/Plot number, street, landmark, Dalsingsarai"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-border flex items-center justify-end gap-3">
        <button
          type="submit"
          disabled={isLoading}
          className="btn btn-primary h-11 px-6 shadow-brand flex items-center gap-2 font-semibold"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Save size={16} />
              Save Changes
            </>
          )}
        </button>
      </div>
    </form>
  )
}
