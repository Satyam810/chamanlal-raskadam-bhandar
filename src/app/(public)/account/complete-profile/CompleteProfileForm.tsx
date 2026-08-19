'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserCheck, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react'
import { updateCustomerProfileAction } from '@/lib/supabase/customer-actions'
import { useToast } from '@/components/ui/Toast'
import { indianPhoneRegex } from '@/lib/validations'

interface CompleteProfileFormProps {
  initialName?: string
  initialPhone?: string
  email?: string
  redirect?: string
}

export default function CompleteProfileForm({
  initialName = '',
  initialPhone = '',
  email = '',
  redirect = '/account',
}: CompleteProfileFormProps) {
  const router = useRouter()
  const { toast } = useToast()

  const [fullName, setFullName] = useState(initialName)
  const [phone, setPhone] = useState(
    initialPhone.replace(/^\+91/, '').replace(/^91(?=\d{10})/, '').trim()
  )
  const [address, setAddress] = useState('')
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [nameError, setNameError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handlePhoneChange = (val: string) => {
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
    if (!cleanPhone || !indianPhoneRegex.test(cleanPhone)) {
      setPhoneError('Please enter a valid 10-digit Indian mobile number (starts with 6, 7, 8, or 9)')
      toast({
        title: 'Mobile Number Required',
        description: 'Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.',
        type: 'error',
      })
      return
    }
    setPhoneError(null)

    setIsLoading(true)

    const res = await updateCustomerProfileAction({
      full_name: fullName.trim(),
      phone: cleanPhone,
      address: address.trim() || undefined,
    })

    setIsLoading(false)

    if (res.success) {
      toast({
        title: 'Profile Complete',
        description: 'Welcome to Chamanlal Raskadam Bhandar!',
        type: 'success',
      })
      router.push(redirect)
      router.refresh()
    } else {
      toast({
        title: 'Update Failed',
        description: res.error || 'Could not save profile details. Please try again.',
        type: 'error',
      })
    }
  }

  return (
    <div className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-sm overflow-hidden animate-slide-up">
      <div className="p-6 sm:p-8 text-center border-b border-border bg-cream-50/50">
        <div className="w-12 h-12 bg-saffron-100 rounded-full flex items-center justify-center text-brand mx-auto mb-3 shadow-sm">
          <UserCheck size={24} />
        </div>
        <h1 className="font-display text-2xl text-warm-900 font-bold mb-1">
          Complete Your Profile
        </h1>
        <p>Please provide your mobile number so we can send you order receipts and delivery updates.</p>
      </div>
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
        <div>
          <label className="form-label" htmlFor="email">Email Address</label>
          <input id="email" type="email" disabled value={email} className="form-input bg-cream-100/70 text-warm-500 cursor-not-allowed" />
        </div>
        <div>
          <label className="form-label" htmlFor="fullName">Full Name <span className="text-brand">*</span></label>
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
            placeholder="e.g. Ramesh Kumar"
            autoComplete="name"
          />
          {nameError && (
            <p className="form-error mt-1 flex items-center gap-1">
              <AlertCircle size={14} /> {nameError}
            </p>
          )}
        </div>
        <div>
          <label className="form-label" htmlFor="phone">Mobile Number <span className="text-brand">*</span></label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-500 text-sm border-r border-border pr-2 font-medium">
              +91
            </span>
            <input
              id="phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className={`form-input pl-14 bg-cream-50 focus:bg-white ${phoneError ? 'form-input-error' : ''}`}
              placeholder="9876543210"
              autoComplete="tel"
              maxLength={10}
            />
          </div>
          {phoneError ? (
            <p className="form-error mt-1 flex items-center gap-1">
              <AlertCircle size={14} /> {phoneError}
            </p>
          ) : (
            <p className="text-xs text-warm-500 mt-1">Required for order tracking and WhatsApp notifications.</p>
          )}
        </div>
        <div>
          <label className="form-label" htmlFor="address">Delivery Address (optional)</label>
          <textarea id="address" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} className="form-input bg-cream-50 focus:bg-white text-sm" placeholder="House/Plot no, landmark, Dalsingsarai" />
        </div>
        <div className="pt-2">
          <button type="submit" disabled={isLoading || !!phoneError || !!nameError} className="btn btn-primary w-full h-12 shadow-brand flex items-center justify-center gap-2 group font-semibold text-base">
            {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (<>Save & Continue <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>)}
          </button>
        </div>
        <div className="flex items-center justify-center gap-2 text-xs text-warm-500 pt-2">
          <ShieldCheck size={14} className="text-emerald-600" />
          <span>Your information is strictly protected and never shared.</span>
        </div>
      </form>
    </div>
  )
}
