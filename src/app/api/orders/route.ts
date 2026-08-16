import { NextRequest, NextResponse } from 'next/server'

/**
 * POST /api/orders
 * Create a new order.
 * Phase 1: Validates input and returns mock success.
 * Phase 2: Insert into Supabase, generate order_token, send confirmation.
 *
 * Security notes for Phase 2:
 * - Validate shop is open before creating order
 * - Snapshot product prices at order creation time (NEVER trust client-submitted prices)
 * - Generate order_token server-side using crypto-secure random
 * - Create audit log via service role (never trust client for this)
 * - Verify product availability before accepting order
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    const { customer_name, customer_phone, fulfillment_type, items, payment_method } = body

    if (!customer_name || !customer_phone || !fulfillment_type || !items?.length) {
      return NextResponse.json(
        { data: null, error: { message: 'Missing required order fields' } },
        { status: 400 }
      )
    }

    if (fulfillment_type === 'delivery' && !body.delivery_address) {
      return NextResponse.json(
        { data: null, error: { message: 'Delivery address is required for delivery orders' } },
        { status: 400 }
      )
    }

    // Phase 2: Fetch real product prices from database and validate
    // CRITICAL: Never trust client-submitted prices
    // const { data: products } = await supabase
    //   .from('products')
    //   .select('id, name, price, unit, is_available, is_archived')
    //   .in('id', items.map((i: any) => i.product_id))
    //
    // Verify each item is available and calculate prices server-side
    // const orderItems = products.map(product => ({
    //   product_id: product.id,
    //   product_name: product.name,     // snapshot
    //   unit_price: product.price,       // snapshot — from DB, not client
    //   unit: product.unit,              // snapshot
    //   quantity: items.find(i => i.product_id === product.id).quantity,
    //   subtotal: product.price * quantity,
    // }))

    // Phase 2: Generate secure order_token
    // const { nanoid } = await import('nanoid')
    // const order_token = nanoid(21)

    // Phase 1: Return mock success
    const mockToken = 'demo-order-token-' + Math.random().toString(36).slice(2, 9)

    return NextResponse.json({
      data: {
        order_token: mockToken,
        order_number: 'CRB-DEMO-0001',
        status: 'new',
        message:
          'Order created (mock). Connect Supabase in Phase 2 for live orders.',
      },
      error: null,
    })
  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json(
      { data: null, error: { message: 'Failed to create order' } },
      { status: 500 }
    )
  }
}

/**
 * GET /api/orders
 * Admin: List orders with filters.
 * Phase 2: Requires admin authentication via Supabase session.
 */
export async function GET(request: NextRequest) {
  // Phase 2: Verify admin session
  // const supabase = await createClient()
  // const { data: { user } } = await supabase.auth.getUser()
  // if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  // const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  // if (!profile || !['owner', 'manager', 'staff'].includes(profile.role)) {
  //   return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  // }

  // Phase 1: Return mock data
  const { mockOrders } = await import('@/lib/mock-data')
  return NextResponse.json({ data: mockOrders, error: null })
}
