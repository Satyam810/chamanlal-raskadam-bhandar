import { NextRequest, NextResponse } from 'next/server'
import { getBusinessSettings, getBusinessHours } from '@/lib/supabase/queries'

/**
 * GET /api/settings
 * Public endpoint to fetch business settings from Supabase.
 * Returns only safe public fields (no admin-only data).
 */
export async function GET() {
  const [businessSettings, businessHours] = await Promise.all([
    getBusinessSettings(),
    getBusinessHours(),
  ])

  // Only expose public-safe fields to the browser
  const publicSettings = {
    shop_name: businessSettings.shop_name,
    tagline: businessSettings.tagline,
    mobile: businessSettings.mobile,
    whatsapp: businessSettings.whatsapp,
    email: businessSettings.email,
    address: businessSettings.address,
    google_maps_url: businessSettings.google_maps_url,
    instagram_url: businessSettings.instagram_url,
    facebook_url: businessSettings.facebook_url,
    shop_status: businessSettings.shop_status,
    closure_message: businessSettings.closure_message,
    delivery_enabled: businessSettings.delivery_enabled,
    delivery_fee: businessSettings.delivery_fee,
    min_order_amount: businessSettings.min_order_amount,
    payment_methods: businessSettings.payment_methods,
    business_hours: businessHours,
  }

  return NextResponse.json({ data: publicSettings, error: null })
}

/**
 * PATCH /api/settings
 * Admin: Update business settings.
 */
export async function PATCH(request: NextRequest) {
  return NextResponse.json({
    data: { message: 'Settings update will be handled in Admin CRUD step.' },
    error: null,
  })
}
