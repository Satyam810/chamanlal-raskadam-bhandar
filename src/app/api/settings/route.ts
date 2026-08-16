import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/settings
 * Public endpoint to fetch business settings.
 * Returns only safe public fields (no admin-only data).
 *
 * Phase 2: Query Supabase business_settings table.
 */
export async function GET() {
  // Phase 1: Return mock settings (public fields only)
  const { mockBusinessSettings, mockBusinessHours } = await import('@/lib/mock-data')

  // Only expose public-safe fields to the browser
  const publicSettings = {
    shop_name: mockBusinessSettings.shop_name,
    tagline: mockBusinessSettings.tagline,
    mobile: mockBusinessSettings.mobile,
    whatsapp: mockBusinessSettings.whatsapp,
    email: mockBusinessSettings.email,
    address: mockBusinessSettings.address,
    google_maps_url: mockBusinessSettings.google_maps_url,
    instagram_url: mockBusinessSettings.instagram_url,
    facebook_url: mockBusinessSettings.facebook_url,
    shop_status: mockBusinessSettings.shop_status,
    closure_message: mockBusinessSettings.closure_message,
    delivery_enabled: mockBusinessSettings.delivery_enabled,
    delivery_fee: mockBusinessSettings.delivery_fee,
    min_order_amount: mockBusinessSettings.min_order_amount,
    payment_methods: mockBusinessSettings.payment_methods,
    business_hours: mockBusinessHours,
  }

  return NextResponse.json({ data: publicSettings, error: null })
}

/**
 * PATCH /api/settings
 * Admin: Update business settings.
 * Phase 2: Requires owner/manager authentication.
 * Audit log is generated server-side.
 */
export async function PATCH(request: NextRequest) {
  // Phase 2:
  // const supabase = await createClient()
  // const { data: { user } } = await supabase.auth.getUser()
  // Verify role is owner or manager
  // Update settings
  // Create audit log via service role (never client-submitted)

  // Phase 1: Return mock success
  return NextResponse.json({
    data: { message: 'Settings updated (mock). Connect Supabase in Phase 2.' },
    error: null,
  })
}
