'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Save, AlertCircle } from 'lucide-react'

import { mockBusinessSettings } from '@/lib/mock-data'
import { businessSettingsSchema, type BusinessSettingsFormValues } from '@/lib/validations'
import { useToast } from '@/components/ui/Toast'

export default function AdminSettingsPage() {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BusinessSettingsFormValues>({
    resolver: zodResolver(businessSettingsSchema),
    defaultValues: {
      shop_name: mockBusinessSettings.shop_name,
      tagline: mockBusinessSettings.tagline || '',
      mobile: mockBusinessSettings.mobile || '',
      whatsapp: mockBusinessSettings.whatsapp || '',
      email: mockBusinessSettings.email || '',
      address: mockBusinessSettings.address || '',
      google_maps_url: mockBusinessSettings.google_maps_url || '',
      instagram_url: mockBusinessSettings.instagram_url || '',
      facebook_url: mockBusinessSettings.facebook_url || '',
      delivery_enabled: mockBusinessSettings.delivery_enabled,
      delivery_fee: mockBusinessSettings.delivery_fee,
      min_order_amount: mockBusinessSettings.min_order_amount,
    },
  })

  const deliveryEnabled = watch('delivery_enabled')

  const onSubmit = async (data: BusinessSettingsFormValues) => {
    setIsSubmitting(true)
    
    // Simulate API call
    setTimeout(() => {
      toast({
        title: 'Settings Saved',
        description: 'Business information updated successfully (Demo Mode).',
        type: 'success',
      })
      setIsSubmitting(false)
    }, 800)
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-display text-warm-900 mb-1">Business Information</h1>
          <p className="text-warm-500 text-sm">Update your public shop details and contact info.</p>
        </div>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg mb-8 flex gap-3 text-sm text-blue-800">
        <AlertCircle size={20} className="shrink-0 mt-0.5 text-blue-500" />
        <div>
          <p className="font-semibold mb-1">Phase 1 Demo Mode</p>
          <p>These settings are currently populated from mock data. Saving will show a success message but will not persist until Phase 2 when Supabase is connected.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        
        {/* Core Identity */}
        <section className="card p-6">
          <h2 className="text-lg font-bold text-warm-900 mb-6 border-b border-border pb-2">Core Identity</h2>
          
          <div className="space-y-5">
            <div>
              <label className="form-label">Shop Name *</label>
              <input
                type="text"
                className={`form-input ${errors.shop_name ? 'form-input-error' : ''}`}
                {...register('shop_name')}
              />
              {errors.shop_name && <p className="form-error">{errors.shop_name.message}</p>}
            </div>
            
            <div>
              <label className="form-label">Tagline (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. A legendary sweet shop in Dalsingsarai"
                {...register('tagline')}
              />
              <p className="form-hint">A short description shown on the home page and in SEO tags.</p>
              {errors.tagline && <p className="form-error">{errors.tagline.message}</p>}
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="card p-6">
          <h2 className="text-lg font-bold text-warm-900 mb-6 border-b border-border pb-2">Contact & Location</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="form-label">Mobile Number</label>
              <input
                type="tel"
                className="form-input"
                placeholder="10-digit number"
                {...register('mobile')}
              />
              {errors.mobile && <p className="form-error">{errors.mobile.message}</p>}
            </div>
            
            <div>
              <label className="form-label">WhatsApp Number</label>
              <input
                type="tel"
                className="form-input"
                placeholder="Include country code, e.g., 919876543210"
                {...register('whatsapp')}
              />
              <p className="form-hint">Used for the WhatsApp chat button.</p>
              {errors.whatsapp && <p className="form-error">{errors.whatsapp.message}</p>}
            </div>
            
            <div className="md:col-span-2">
              <label className="form-label">Physical Address</label>
              <textarea
                rows={2}
                className="form-input resize-none"
                {...register('address')}
              />
              {errors.address && <p className="form-error">{errors.address.message}</p>}
            </div>
            
            <div className="md:col-span-2">
              <label className="form-label">Google Maps URL</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://maps.google.com/..."
                {...register('google_maps_url')}
              />
              {errors.google_maps_url && <p className="form-error">{errors.google_maps_url.message}</p>}
            </div>
          </div>
        </section>

        {/* Delivery Settings */}
        <section className="card p-6">
          <h2 className="text-lg font-bold text-warm-900 mb-6 border-b border-border pb-2">Delivery Settings</h2>
          
          <div className="space-y-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="w-5 h-5 rounded text-brand focus:ring-brand border-border"
                {...register('delivery_enabled')}
              />
              <div>
                <div className="font-medium text-warm-900">Enable Local Delivery</div>
                <div className="text-sm text-warm-500">Allow customers to choose delivery at checkout.</div>
              </div>
            </label>

            {deliveryEnabled && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-4 bg-cream-50 rounded-lg border border-border">
                <div>
                  <label className="form-label">Delivery Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    {...register('delivery_fee', { valueAsNumber: true })}
                  />
                  {errors.delivery_fee && <p className="form-error">{errors.delivery_fee.message}</p>}
                </div>
                <div>
                  <label className="form-label">Minimum Order Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    {...register('min_order_amount', { valueAsNumber: true })}
                  />
                  {errors.min_order_amount && <p className="form-error">{errors.min_order_amount.message}</p>}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Social Links */}
        <section className="card p-6">
          <h2 className="text-lg font-bold text-warm-900 mb-6 border-b border-border pb-2">Social Media</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="form-label">Instagram URL</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://instagram.com/..."
                {...register('instagram_url')}
              />
              {errors.instagram_url && <p className="form-error">{errors.instagram_url.message}</p>}
            </div>
            
            <div>
              <label className="form-label">Facebook URL</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://facebook.com/..."
                {...register('facebook_url')}
              />
              {errors.facebook_url && <p className="form-error">{errors.facebook_url.message}</p>}
            </div>
          </div>
        </section>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary shadow-brand px-8 w-full sm:w-auto h-12 sm:h-auto"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Save size={16} />
                Save Changes
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
