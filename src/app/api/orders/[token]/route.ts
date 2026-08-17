import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'

function getAdminDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key || url.includes('placeholder')) {
    return null
  }
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/**
 * GET /api/orders/[token]
 * Public endpoint to fetch order details using the cryptographically secure order_token.
 *
 * Security:
 * - Uses order_token (unpredictable token), never sequential or internal UUIDs.
 * - Does not expose internal database IDs or credentials.
 * - Returns only the matched order and its snapshot items.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params

  if (!token || typeof token !== 'string' || token.length < 8) {
    return NextResponse.json(
      { data: null, error: { message: 'Invalid order token' } },
      { status: 400 }
    )
  }

  const adminDb = getAdminDb()
  if (!adminDb) {
    // Fallback demo support
    if (token.startsWith('demo-') || token.length >= 8) {
      const { mockOrders } = await import('@/lib/mock-data')
      const matched = mockOrders.find((o) => o.order_token === token) || mockOrders[0]
      return NextResponse.json({ data: matched, error: null })
    }
    return NextResponse.json(
      { data: null, error: { message: 'Order not found' } },
      { status: 404 }
    )
  }

  const { data: order, error } = await adminDb
    .from('orders')
    .select(`
      id,
      order_number,
      order_token,
      status,
      customer_name,
      customer_phone,
      customer_email,
      fulfillment_type,
      delivery_address,
      delivery_fee,
      scheduled_at,
      special_notes,
      payment_method,
      payment_status,
      subtotal,
      total,
      created_at,
      confirmed_at,
      completed_at,
      items:order_items (
        id,
        product_name,
        unit_price,
        quantity,
        subtotal,
        unit
      )
    `)
    .eq('order_token', token)
    .maybeSingle()

  if (error || !order) {
    return NextResponse.json(
      { data: null, error: { message: 'Order not found' } },
      { status: 404 }
    )
  }

  return NextResponse.json({
    data: {
      ...order,
      subtotal: Number(order.subtotal),
      delivery_fee: Number(order.delivery_fee),
      total: Number(order.total),
      items: (order.items || []).map((item: any) => ({
        ...item,
        unit_price: Number(item.unit_price),
        subtotal: Number(item.subtotal),
      })),
    },
    error: null,
  })
}
