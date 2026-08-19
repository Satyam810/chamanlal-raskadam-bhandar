'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Phone, MapPin, Save, Check, AlertCircle } from 'lucide-react'
import { updateCustomerProfileAction } from '@/lib/supabase/customer-actions'
import { useToast } from '@/components/ui/Toast'
import { indianPhoneRegex } from '@/lib/validations'
import type { Profile } from '@/types'

interface ProfileFormProps {
  initialProfile: Profile | null
  email?: string
}

export default function ProfileForm({ initialProfile, email }: ProfileFormProps) {
  const router = useRouter()
  const { toast } = useToast()

  const [fullName, setFullName] = useState(initialProfile?.full_name || '')
  const [phone, setPhone] = useState(
    (initialProfile?.phone || '').replace(/^\+91/, '').replace(/^91(?=\d{10})/, '').trim()
  )
  const [address, setAddress] = useState(initialProfile?.address || '')
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [nameError, setNameError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handlePhoneChange = (val: string) => {
    // Keep only numbers and max 10 digits
    const cleaned = val.replace(/\D/g, '').slice(0, 10)
    setPhone(cleaned)
    if (cleaned && !indianPhoneRegex.test(cleaned)) {
      setPhoneError('Please enter a valid 10-digit Indian mobile number (starts with 6, 7, 8, or 9)')
    } else {
      setPhoneError(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!fullName.trim() || fullName.trim().length < 2) {
      setNameError('Name must be at least 2 characters')
      return
    }
    setNameError(null)

    const cleanPhone = phone.trim()
    if (cleanPhone && !indianPhoneRegex.test(cleanPhone)) {
      setPhoneError('Please enter a valid 10-digit Indian mobile number (starts with 6, 7, 8, or 9)')
      toast({
        title: 'Invalid Mobile Number',
        description: 'Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
        type: 'error',
      })
      return
    }
    setPhoneError(null)

    setIsLoading(true)

    const res = await updateCustomerProfileAction({
      full_name: fullName.trim(),
      phone: cleanPhone,
      address: address.trim(),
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
            Full Name <span className="text-brand">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            required
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value)
              if (nameError) setNameError(null)
            }}
            className={`form-input bg-cream-50 focus:bg-white ${nameError ? 'form-input-error' : ''}`}
            placeholder="Your full name"
          />
          {nameError && (
            <p className="form-error mt-1 flex items-center gap-1">
              <AlertCircle size={14} /> {nameError}
            </p>
          )}
        </div>

        <div>
          <label className="form-label" htmlFor="phone">
            Primary Mobile Number (for order SMS & delivery)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-500 text-sm border-r border-border pr-2 font-medium">
              +91
            </span>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className={`form-input pl-14 bg-cream-50 focus:bg-white ${phoneError ? 'form-input-error' : ''}`}
              placeholder="9876543210"
              maxLength={10}
            />
          </div>
          {phoneError ? (
            <p className="form-error mt-1 flex items-center gap-1">
              <AlertCircle size={14} /> {phoneError}
            </p>
          ) : (
            <p className="text-xs text-warm-400 mt-1">
              10-digit Indian mobile number starting with 6, 7, 8, or 9
            </p>
          )}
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
          disabled={isLoading || !!phoneError || !!nameError}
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
