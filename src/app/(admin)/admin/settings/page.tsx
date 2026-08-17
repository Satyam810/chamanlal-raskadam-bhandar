'use client'

import { useState, useEffect } from 'react'
import { Save } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import type { BusinessSettings } from '@/types'
import {
  getAdminBusinessSettings,
  updateBusinessSettingsAction,
} from '@/lib/supabase/admin-actions'

export default function AdminSettingsPage() {
  const { toast } = useToast()
  const [settings, setSettings] = useState<BusinessSettings | null>(null)
  const [shopName, setShopName] = useState('')
  const [tagline, setTagline] = useState('')
  const [mobile, setMobile] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [googleMapsUrl, setGoogleMapsUrl] = useState('')
  const [instagramUrl, setInstagramUrl] = useState('')
  const [facebookUrl, setFacebookUrl] = useState('')
  const [deliveryEnabled, setDeliveryEnabled] = useState(false)
  const [deliveryFee, setDeliveryFee] = useState<number>(0)
  const [minOrderAmount, setMinOrderAmount] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function loadSettings() {
      setIsLoading(true)
      const data = await getAdminBusinessSettings()
      setSettings(data)
      setShopName(data.shop_name)
      setTagline(data.tagline || '')
      setMobile(data.mobile || '')
      setWhatsapp(data.whatsapp || '')
      setEmail(data.email || '')
      setAddress(data.address || '')
      setGoogleMapsUrl(data.google_maps_url || '')
      setInstagramUrl(data.instagram_url || '')
      setFacebookUrl(data.facebook_url || '')
      setDeliveryEnabled(data.delivery_enabled)
      setDeliveryFee(data.delivery_fee)
      setMinOrderAmount(data.min_order_amount)
      setIsLoading(false)
    }
    loadSettings()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!shopName.trim()) {
      toast({ title: 'Validation Error', description: 'Shop name is required.', type: 'error' })
      return
    }

    setIsSubmitting(true)

    const res = await updateBusinessSettingsAction({
      shop_name: shopName.trim(),
      tagline: tagline.trim() || null,
      mobile: mobile.trim() || null,
      whatsapp: whatsapp.trim() || null,
      email: email.trim() || null,
      address: address.trim() || null,
      google_maps_url: googleMapsUrl.trim() || null,
      instagram_url: instagramUrl.trim() || null,
      facebook_url: facebookUrl.trim() || null,
      delivery_enabled: deliveryEnabled,
      delivery_fee: Number(deliveryFee),
      min_order_amount: Number(minOrderAmount),
    })

    if (res.success) {
      toast({
        title: 'Settings Saved',
        description: 'Business information updated successfully.',
        type: 'success',
      })
    } else {
      toast({
        title: 'Save Failed',
        description: res.error || 'Could not save settings.',
        type: 'error',
      })
    }

    setIsSubmitting(false)
  }

  if (isLoading) {
    return (
      <div className="p-8 text-center text-warm-500">
        Loading business information…
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-display text-warm-900 mb-1">Business Information</h1>
          <p className="text-warm-500 text-sm">Update your public shop details and contact info.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Core Identity */}
        <section className="card p-6">
          <h2 className="text-lg font-bold text-warm-900 mb-6 border-b border-border pb-2">Core Identity</h2>
          
          <div className="space-y-5">
            <div>
              <label className="form-label" htmlFor="shop-name">Shop Name *</label>
              <input
                id="shop-name"
                type="text"
                required
                className="form-input"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
              />
            </div>
            
            <div>
              <label className="form-label" htmlFor="tagline">Tagline (Optional)</label>
              <input
                id="tagline"
                type="text"
                className="form-input"
                placeholder="e.g. Freshly Made, Every Single Day"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
              />
              <p className="form-hint">A short description shown on the home page and in SEO tags.</p>
            </div>
          </div>
        </section>

        {/* Contact Details */}
        <section className="card p-6">
          <h2 className="text-lg font-bold text-warm-900 mb-6 border-b border-border pb-2">Contact & Location</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="form-label" htmlFor="mobile">Mobile Number</label>
              <input
                id="mobile"
                type="tel"
                className="form-input"
                placeholder="9876543210"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
            </div>
            
            <div>
              <label className="form-label" htmlFor="whatsapp">WhatsApp Number</label>
              <input
                id="whatsapp"
                type="tel"
                className="form-input"
                placeholder="9876543210"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-5 space-y-5">
            <div>
              <label className="form-label" htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="contact@chamanlal.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label" htmlFor="address">Physical Address</label>
              <textarea
                id="address"
                rows={2}
                className="form-input"
                placeholder="Dalsingsarai-Samastipur Road, Dalsingsarai, Bihar"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label" htmlFor="maps-url">Google Maps URL</label>
              <input
                id="maps-url"
                type="url"
                className="form-input text-xs font-mono"
                placeholder="https://maps.google.com/..."
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Social Links */}
        <section className="card p-6">
          <h2 className="text-lg font-bold text-warm-900 mb-6 border-b border-border pb-2">Social Media</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="form-label" htmlFor="instagram">Instagram URL</label>
              <input
                id="instagram"
                type="url"
                className="form-input text-xs font-mono"
                placeholder="https://instagram.com/..."
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
              />
            </div>
            
            <div>
              <label className="form-label" htmlFor="facebook">Facebook URL</label>
              <input
                id="facebook"
                type="url"
                className="form-input text-xs font-mono"
                placeholder="https://facebook.com/..."
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Delivery Options */}
        <section className="card p-6">
          <h2 className="text-lg font-bold text-warm-900 mb-6 border-b border-border pb-2">Delivery Settings</h2>

          <div className="space-y-5">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={deliveryEnabled}
                onChange={(e) => setDeliveryEnabled(e.target.checked)}
                className="w-5 h-5 text-brand rounded border-border"
              />
              <span className="text-sm font-semibold text-warm-900">Enable Home Delivery</span>
            </label>

            {deliveryEnabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div>
                  <label className="form-label" htmlFor="delivery-fee">Delivery Fee (₹ INR)</label>
                  <input
                    id="delivery-fee"
                    type="number"
                    min="0"
                    className="form-input"
                    value={deliveryFee}
                    onChange={(e) => setDeliveryFee(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="min-order">Minimum Order Amount (₹ INR)</label>
                  <input
                    id="min-order"
                    type="number"
                    min="0"
                    className="form-input"
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(Number(e.target.value))}
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Save Button */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary btn-lg shadow-brand min-w-[160px]"
          >
            <Save size={18} />
            {isSubmitting ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
