'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Check, Package, Truck, Lock, AlertCircle } from 'lucide-react'
import Link from 'next/link'

import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import { checkoutSchema, type CheckoutFormValues } from '@/lib/validations'
import { useToast } from '@/components/ui/Toast'
import type { BusinessSettings } from '@/types'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, getTotal, clearCart, hasUnavailablePrices } = useCartStore()
  const { toast } = useToast()
  
  const [settings, setSettings] = useState<BusinessSettings | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [mounted, setMounted] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fulfillment_type: 'pickup',
      payment_method: 'cash',
    },
  })

  const fulfillmentType = watch('fulfillment_type')
  const deliveryFee =
    fulfillmentType === 'delivery' && settings?.delivery_enabled
      ? settings.delivery_fee
      : 0
  const subtotal = getTotal()
  const total = subtotal + deliveryFee

  useEffect(() => {
    document.title = 'Checkout | Chamanlal Raskadam Bhandar'
    setMounted(true)
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings')
        if (res.ok) {
          const data = await res.json()
          if (data) {
            setSettings(data)
            if (data.payment_methods?.length > 0) {
              setValue('payment_method', data.payment_methods[0])
            }
          }
        }

        // Prefill logged-in customer info if available
        const { createClient } = await import('@/lib/supabase/client')
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (user) {
          if (user.email) setValue('customer_email', user.email)
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .maybeSingle()

          const userName = profile?.full_name || user.user_metadata?.full_name || user.user_metadata?.name || ''
          const userPhone = user.user_metadata?.phone || profile?.phone || ''
          const userAddress = user.user_metadata?.address || profile?.address || ''

          if (userName) setValue('customer_name', userName)
          if (userPhone) {
            // Clean phone string (e.g. remove +91 prefix if already present for 10-digit input)
            const cleanPhone = userPhone.replace(/^\+91/, '').replace(/^91(?=\d{10})/, '').trim()
            setValue('customer_phone', cleanPhone)
          }
          if (userAddress) setValue('delivery_address', userAddress)
        }
      } catch (err) {
        console.error('Failed to load settings or profile:', err)
      }
    }
    loadSettings()

    if (mounted) {
      if (items.length === 0) {
        toast({
          title: 'Cart is empty',
          description: 'Please add items to your cart before checking out.',
          type: 'error',
        })
        router.push('/menu')
      } else if (hasUnavailablePrices()) {
        toast({
          title: 'Pricing Unavailable',
          description: 'Cannot checkout with unpriced ("Price on Request") items in cart.',
          type: 'error',
        })
        router.push('/cart')
      }
    }
  }, [items.length, mounted, router, toast, hasUnavailablePrices, setValue])

  if (!mounted || items.length === 0) return null

  const isClosed =
    settings?.shop_status === 'closed' || settings?.shop_status === 'temporarily_closed'

  const onSubmit = async (data: CheckoutFormValues) => {
    if (isClosed) {
      toast({
        title: 'Shop is Closed',
        description: 'We cannot accept orders at this time.',
        type: 'error',
      })
      return
    }

    setIsSubmitting(true)
    
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          items: items.map(item => ({
            product_id: item.product_id,
            quantity: item.quantity,
          })),
        }),
      })

      const result = await response.json()

      if (response.ok && result.data?.order_token) {
        toast({
          title: 'Order Placed Successfully!',
          description: `Order #${result.data.order_number} confirmed. Redirecting...`,
          type: 'success',
        })
        clearCart()

        // Auto-save phone/address to customer profile metadata for future orders
        try {
          const { createClient } = await import('@/lib/supabase/client')
          const supabase = createClient()
          const { data: { user } } = await supabase.auth.getUser()
          if (user) {
            const updates: Record<string, any> = {}
            if (!user.user_metadata?.phone && data.customer_phone) {
              updates.phone = data.customer_phone.trim()
            }
            if (!user.user_metadata?.address && data.delivery_address) {
              updates.address = data.delivery_address.trim()
            }
            if (Object.keys(updates).length > 0) {
              await supabase.auth.updateUser({ data: updates })
            }
          }
        } catch {
          // Non-blocking background sync
        }

        router.push(`/order/${result.data.order_token}`)
      } else {
        throw new Error(result.error?.message || 'Failed to place order')
      }
    } catch (error) {
      console.error(error)
      toast({
        title: 'Order Failed',
        description: error instanceof Error ? error.message : 'Please try again later.',
        type: 'error',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container-main section-padding page-enter">
      <div className="mb-8 flex items-center">
        <Link href="/cart" className="inline-flex items-center gap-2 text-warm-500 hover:text-brand transition-colors text-sm font-medium min-h-[44px]">
          <ArrowLeft size={16} />
          Back to Cart
        </Link>
      </div>

      <h1 className="section-title mb-8">Secure Checkout</h1>

      {isClosed && (
        <div className="mb-8 p-4 bg-orange-50 border-l-4 border-brand text-warm-800 rounded-r-md">
          <p className="font-medium flex items-center gap-2">
            <span className="text-brand">⚠️</span> The shop is currently closed.
          </p>
          <p className="text-sm mt-1 opacity-90">
            You cannot complete checkout at this moment.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pb-32 lg:pb-0">
        {/* Checkout Form */}
        <div className="lg:col-span-7 xl:col-span-8">
          <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-10">
            
            {/* 1. Contact Details */}
            <section className="bg-surface rounded-2xl border border-border shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-display text-warm-900 mb-6 flex items-center gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-brand text-white text-xs font-sans font-bold">1</span>
                Your Details
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="sm:col-span-2">
                  <label htmlFor="customer_name" className="form-label">Full Name *</label>
                  <input
                    id="customer_name"
                    type="text"
                    autoComplete="name"
                    aria-invalid={!!errors.customer_name}
                    aria-describedby={errors.customer_name ? "name-error" : undefined}
                    className={`form-input ${errors.customer_name ? 'form-input-error' : ''}`}
                    placeholder="Enter your full name"
                    {...register('customer_name')}
                  />
                  {errors.customer_name && <p id="name-error" className="form-error" role="alert">{errors.customer_name.message}</p>}
                </div>
                
                <div>
                  <label htmlFor="customer_phone" className="form-label">Mobile Number *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-warm-500 text-sm border-r border-border pr-2">+91</span>
                    <input
                      id="customer_phone"
                      type="tel"
                      autoComplete="tel-national"
                      aria-invalid={!!errors.customer_phone}
                      aria-describedby={errors.customer_phone ? "phone-error" : undefined}
                      className={`form-input pl-14 ${errors.customer_phone ? 'form-input-error' : ''}`}
                      placeholder="9876543210"
                      {...register('customer_phone')}
                    />
                  </div>
                  {errors.customer_phone && <p id="phone-error" className="form-error" role="alert">{errors.customer_phone.message}</p>}
                </div>
                
                <div>
                  <label htmlFor="customer_email" className="form-label">Email Address (Optional)</label>
                  <input
                    id="customer_email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={!!errors.customer_email}
                    aria-describedby={errors.customer_email ? "email-error" : undefined}
                    className={`form-input ${errors.customer_email ? 'form-input-error' : ''}`}
                    placeholder="For order receipt"
                    {...register('customer_email')}
                  />
                  {errors.customer_email && <p id="email-error" className="form-error" role="alert">{errors.customer_email.message}</p>}
                </div>
              </div>
            </section>

            {/* 2. Fulfillment Options */}
            <section className="bg-surface rounded-2xl border border-border shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-display text-warm-900 mb-6 flex items-center gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-brand text-white text-xs font-sans font-bold">2</span>
                Order Type
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <label className={`
                  relative flex flex-col p-4 cursor-pointer rounded-xl border-2 transition-all
                  ${fulfillmentType === 'pickup' 
                    ? 'border-brand bg-saffron-50' 
                    : 'border-border hover:border-border-strong'}
                `}>
                  <input
                    type="radio"
                    value="pickup"
                    className="sr-only"
                    {...register('fulfillment_type')}
                  />
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold flex items-center gap-2">
                      <Package size={18} className={fulfillmentType === 'pickup' ? 'text-brand' : 'text-warm-500'} />
                      Store Pickup
                    </span>
                    {fulfillmentType === 'pickup' && <div className="w-4 h-4 rounded-full bg-brand flex items-center justify-center text-white"><Check size={10} strokeWidth={3} /></div>}
                  </div>
                  <span className="text-sm text-warm-600">Pick up your order from our store directly. Free.</span>
                </label>

                {settings?.delivery_enabled ? (
                  <label className={`
                    relative flex flex-col p-4 cursor-pointer rounded-xl border-2 transition-all
                    ${fulfillmentType === 'delivery' 
                      ? 'border-brand bg-saffron-50' 
                      : 'border-border hover:border-border-strong'}
                  `}>
                    <input
                      type="radio"
                      value="delivery"
                      className="sr-only"
                      {...register('fulfillment_type')}
                    />
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold flex items-center gap-2">
                        <Truck size={18} className={fulfillmentType === 'delivery' ? 'text-brand' : 'text-warm-500'} />
                        Local Delivery
                      </span>
                      {fulfillmentType === 'delivery' && <div className="w-4 h-4 rounded-full bg-brand flex items-center justify-center text-white"><Check size={10} strokeWidth={3} /></div>}
                    </div>
                    <span className="text-sm text-warm-600">Delivered to your address. {formatPrice(settings.delivery_fee)} fee.</span>
                  </label>
                ) : (
                  <div className="relative flex flex-col p-4 rounded-xl border-2 border-border/50 bg-cream-50 opacity-60">
                    <div className="flex items-center mb-2">
                      <span className="font-semibold flex items-center gap-2 text-warm-500">
                        <Truck size={18} />
                        Local Delivery
                      </span>
                    </div>
                    <span className="text-sm text-warm-500">Currently unavailable.</span>
                  </div>
                )}
              </div>

              {fulfillmentType === 'delivery' && (
                <div className="animate-in slide-in-from-top-2 duration-300">
                  <label htmlFor="delivery_address" className="form-label">Delivery Address *</label>
                  <textarea
                    id="delivery_address"
                    rows={3}
                    autoComplete="street-address"
                    aria-invalid={!!errors.delivery_address}
                    aria-describedby={errors.delivery_address ? "address-error" : undefined}
                    className={`form-input resize-none ${errors.delivery_address ? 'form-input-error' : ''}`}
                    placeholder="Enter your complete delivery address"
                    {...register('delivery_address')}
                  />
                  {errors.delivery_address && <p id="address-error" className="form-error" role="alert">{errors.delivery_address.message}</p>}
                </div>
              )}
            </section>

            {/* 3. Payment & Notes */}
            <section className="bg-surface rounded-2xl border border-border shadow-sm p-6 sm:p-8">
              <h2 className="text-xl font-display text-warm-900 mb-6 flex items-center gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-brand text-white text-xs font-sans font-bold">3</span>
                Payment & Notes
              </h2>

              <div className="mb-6">
                <label className="form-label mb-3">Payment Method</label>
                <div className="space-y-3">
                  {(settings?.payment_methods || ['cash']).map((method) => (
                    <label key={method} className="flex items-center gap-3 p-3 rounded-lg border border-border cursor-pointer hover:bg-cream-50 transition-colors">
                      <input
                        type="radio"
                        value={method}
                        className="text-brand focus:ring-brand"
                        {...register('payment_method')}
                      />
                      <span className="capitalize font-medium text-warm-800">
                        {method.replace(/_/g, ' ')}
                      </span>
                    </label>
                  ))}
                  {errors.payment_method && <p className="form-error">{errors.payment_method.message}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="special_notes" className="form-label">Special Instructions (Optional)</label>
                <textarea
                  id="special_notes"
                  rows={2}
                  className="form-input resize-none"
                  placeholder="Any special packing instructions?"
                  {...register('special_notes')}
                />
              </div>
            </section>
          </form>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-5 xl:col-span-4">
          <div className="bg-surface rounded-2xl border border-border shadow-sm p-6 lg:p-8 sticky top-24">
            <h2 className="text-lg font-bold font-display text-warm-900 mb-4 border-b border-border pb-4">
              Order Summary
            </h2>
            
            {/* Small items list */}
            <div className="max-h-60 overflow-y-auto mb-6 pr-2 space-y-3 -mr-2">
              {items.map((item) => (
                <div key={item.product_id} className="flex justify-between items-start text-sm">
                  <div className="pr-4">
                    <span className="font-medium text-warm-900 block">{item.product_name}</span>
                    <span className="text-warm-500">{item.quantity} × {formatPrice(item.unit_price!)}</span>
                  </div>
                  <span className="font-medium text-warm-900 shrink-0">
                    {formatPrice((item.unit_price ?? 0) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            
            <div className="divider mb-4" />
            
            <div className="space-y-3 text-sm text-warm-700 mb-6">
              <div className="flex justify-between items-center">
                <span>Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Delivery Fee</span>
                <span className="font-medium">{formatPrice(deliveryFee)}</span>
              </div>
            </div>
            
            <div className="flex justify-between items-center mb-8 p-4 bg-cream-50 rounded-lg border border-border">
              <span className="text-base font-bold text-warm-900">Total</span>
              <span className="text-xl font-bold text-brand">{formatPrice(total)}</span>
            </div>
            
            {/* Desktop Place Order Button (hidden on mobile since we have sticky bar) */}
            <div className="hidden lg:block">
              <button
                type="submit"
                form="checkout-form"
                disabled={isSubmitting || isClosed}
                className="btn btn-primary w-full h-12 text-base shadow-brand flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Lock size={16} />
                    Place Order • {formatPrice(total)}
                  </>
                )}
              </button>
              
              <p className="text-xs text-warm-400 text-center mt-4">
                By placing this order, you agree to our terms and conditions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Place Order Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border shadow-[0_-4px_12px_rgba(0,0,0,0.05)] p-4 lg:hidden pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="flex flex-col gap-2 max-w-[800px] mx-auto">
          <button
            type="submit"
            form="checkout-form"
            disabled={isSubmitting || isClosed}
            className="btn btn-primary w-full h-12 text-base shadow-brand flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Lock size={16} />
                Place Order • {formatPrice(total)}
              </>
            )}
          </button>
          <p className="text-xs text-warm-400 text-center">
            By placing this order, you agree to our terms.
          </p>
        </div>
      </div>
    </div>
  )
}
