import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/orders/[token]
 * Public endpoint to get a single order by its secure token.
 *
 * Security: Uses order_token (non-guessable nanoid), NOT the order UUID.
 * No authentication required — the token IS the authorization.
 * Returns only the order matching this exact token.
 *
 * Phase 2: Query Supabase using service role to bypass RLS,
 * verify token matches, return limited order fields.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params

  if (!token || token.length < 10) {
    return NextResponse.json(
      { data: null, error: { message: 'Invalid order token' } },
      { status: 400 }
    )
  }

  // Phase 2 implementation:
  // const adminClient = createAdminClient()
  // const { data: order, error } = await adminClient
  //   .from('orders')
  //   .select(`
  //     id, order_number, order_token, status, customer_name,
  //     fulfillment_type, delivery_address, scheduled_at, special_notes,
  //     payment_method, payment_status, subtotal, delivery_fee, total,
  //     created_at, confirmed_at, completed_at,
  //     items:order_items (
  //       id, product_name, unit_price, quantity, subtotal, unit
  //     )
  //   `)
  //   .eq('order_token', token)
  //   .single()
  //
  // if (error || !order) {
  //   return NextResponse.json(
  //     { data: null, error: { message: 'Order not found' } },
  //     { status: 404 }
  //   )
  // }
  // return NextResponse.json({ data: order, error: null })

  // Phase 1: Return mock response
  if (token.startsWith('demo-order-token-') || token === 'mock-token-abc123') {
    return NextResponse.json({
      data: {
        order_number: 'CRB-DEMO-0001',
        status: 'new',
        customer_name: 'Demo Customer',
        fulfillment_type: 'pickup',
        subtotal: 0,
        delivery_fee: 0,
        total: 0,
        items: [],
        created_at: new Date().toISOString(),
      },
      error: null,
    })
  }

  return NextResponse.json(
    { data: null, error: { message: 'Order not found' } },
    { status: 404 }
  )
}
