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

function maskPhone(phone: string | null | undefined): string {
  if (!phone) return ''
  const trimmed = phone.trim()
  if (trimmed.length <= 4) return '****'
  return `${'*'.repeat(Math.max(4, trimmed.length - 4))}${trimmed.slice(-4)}`
}

/**
 * GET /api/orders/[token]
 * Public endpoint to fetch order details using the cryptographically secure order_token.
 *
 * Security:
 * - Uses order_token (unpredictable token with 144 bits of entropy), never sequential or internal UUIDs.
 * - Does not expose internal database IDs, full customer emails, unmasked phone numbers, or credentials.
 * - Returns only the matched order and its snapshot items required for public order tracking.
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
      return NextResponse.json({
        data: {
          order_number: matched.order_number,
          order_token: matched.order_token,
          status: matched.status,
          customer_name: matched.customer_name,
          customer_phone: maskPhone(matched.customer_phone),
          fulfillment_type: matched.fulfillment_type,
          delivery_fee: Number(matched.delivery_fee || 0),
          subtotal: Number(matched.subtotal || 0),
          total: Number(matched.total || 0),
          scheduled_at: matched.scheduled_at || null,
          payment_method: matched.payment_method || 'cash',
          payment_status: matched.payment_status || 'pending',
          cancelled_reason: matched.cancelled_reason || null,
          created_at: matched.created_at,
          confirmed_at: matched.confirmed_at || null,
          completed_at: matched.completed_at || null,
          items: (matched.items || []).map((item: any) => ({
            product_name: item.product_name,
            unit_price: Number(item.unit_price),
            quantity: Number(item.quantity),
            subtotal: Number(item.subtotal),
            unit: item.unit,
          })),
        },
        error: null,
      })
    }
    return NextResponse.json(
      { data: null, error: { message: 'Order not found' } },
      { status: 404 }
    )
  }

  const { data: order, error } = await adminDb
    .from('orders')
    .select(`
      order_number,
      order_token,
      status,
      customer_name,
      customer_phone,
      fulfillment_type,
      delivery_fee,
      scheduled_at,
      payment_method,
      payment_status,
      cancelled_reason,
      subtotal,
      total,
      created_at,
      confirmed_at,
      completed_at,
      items:order_items (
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
      order_number: order.order_number,
      order_token: order.order_token,
      status: order.status,
      customer_name: order.customer_name,
      customer_phone: maskPhone(order.customer_phone),
      fulfillment_type: order.fulfillment_type,
      delivery_fee: Number(order.delivery_fee),
      subtotal: Number(order.subtotal),
      total: Number(order.total),
      scheduled_at: order.scheduled_at,
      payment_method: order.payment_method,
      payment_status: order.payment_status,
      cancelled_reason: order.cancelled_reason,
      created_at: order.created_at,
      confirmed_at: order.confirmed_at,
      completed_at: order.completed_at,
      items: (order.items || []).map((item: any) => ({
        product_name: item.product_name,
        unit_price: Number(item.unit_price),
        quantity: Number(item.quantity),
        subtotal: Number(item.subtotal),
        unit: item.unit,
      })),
    },
    error: null,
  })
}
