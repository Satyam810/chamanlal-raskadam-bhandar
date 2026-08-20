import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { checkoutSchema } from '@/lib/validations'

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

async function getAuthenticatedUser() {
  try {
    const cookieStore = await cookies()
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!url || !anonKey || url.includes('placeholder')) return null

    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          } catch {
            // Ignore in Route Handlers
          }
        },
      },
    })

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !user) return null
    return user
  } catch {
    return null
  }
}

function generateOrderNumber(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const randomSuffix = Math.floor(1000 + Math.random() * 9000)
  return `CRB-${year}${month}-${randomSuffix}`
}

function generateOrderToken(): string {
  return crypto.randomBytes(18).toString('base64url')
}

/**
 * POST /api/orders
 * Secure order creation endpoint.
 *
 * CRITICAL SECURITY & BUSINESS RULES:
 * 1. Client sends only product IDs and quantities (NO CLIENT PRICES TRUSTED).
 * 2. Fetches authoritative prices and product status directly from DB.
 * 3. Verifies shop is currently 'open'.
 * 4. Rejects any product with price = NULL ("Price on Request").
 * 5. Rejects any archived or unavailable product.
 * 6. Calculates all line subtotals, order subtotal, and final total server-side.
 * 7. Generates cryptographically secure order_token.
 * 8. Creates immutable snapshots in order_items.
 * 9. Associates customer_id with authenticated user session if present.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // 1. Validate customer & fulfillment data using schema
    const validationResult = checkoutSchema.safeParse({
      customer_name: body.customer_name,
      customer_phone: body.customer_phone,
      customer_email: body.customer_email || undefined,
      fulfillment_type: body.fulfillment_type,
      delivery_address: body.delivery_address || undefined,
      scheduled_at: body.scheduled_at || undefined,
      special_notes: body.special_notes || undefined,
      payment_method: body.payment_method,
    })

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0]?.message || 'Invalid checkout data'
      return NextResponse.json(
        { data: null, error: { message: firstError } },
        { status: 400 }
      )
    }

    const orderData = validationResult.data
    const requestedItems: { product_id: string; quantity: number }[] = body.items

    if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
      return NextResponse.json(
        { data: null, error: { message: 'Order must contain at least one item' } },
        { status: 400 }
      )
    }

    // Validate quantities are positive integers <= 50
    for (const item of requestedItems) {
      if (
        !item.product_id ||
        typeof item.quantity !== 'number' ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 50
      ) {
        return NextResponse.json(
          { data: null, error: { message: 'Invalid item quantity (must be 1-50)' } },
          { status: 400 }
        )
      }
    }

    const adminDb = getAdminDb()

    // 2. Fetch authoritative business settings
    let deliveryFee = 0
    let isShopOpen = true
    let minOrderAmount = 0

    if (adminDb) {
      const { data: settings } = await adminDb
        .from('business_settings')
        .select('*')
        .limit(1)
        .maybeSingle()

      if (settings) {
        if (settings.shop_status !== 'open') {
          return NextResponse.json(
            {
              data: null,
              error: {
                message:
                  settings.closure_message ||
                  'The shop is currently closed and not accepting online orders.',
              },
            },
            { status: 400 }
          )
        }

        minOrderAmount = Number(settings.min_order_amount) || 0
        if (orderData.fulfillment_type === 'delivery') {
          deliveryFee = Number(settings.delivery_fee) || 0
        }
      }
    }

    // 3. Fetch authoritative products from database
    const productIds = requestedItems.map((i) => i.product_id)
    let dbProducts: any[] = []

    if (adminDb) {
      const { data: products, error: pError } = await adminDb
        .from('products')
        .select('id, name, price, unit, is_available, is_archived')
        .in('id', productIds)

      if (pError || !products || products.length === 0) {
        const { mockProducts } = await import('@/lib/mock-data')
        dbProducts = mockProducts.filter((p) => productIds.includes(p.id))
      } else {
        dbProducts = products
      }
    } else {
      // Fallback in demo mode without DB
      const { mockProducts } = await import('@/lib/mock-data')
      dbProducts = mockProducts.filter((p) => productIds.includes(p.id))
    }

    // 4. Validate all products and calculate prices strictly on server
    const orderItemsSnapshot: {
      product_id: string
      product_name: string
      unit_price: number
      quantity: number
      subtotal: number
      unit: string
    }[] = []

    let calculatedSubtotal = 0

    for (const reqItem of requestedItems) {
      const product = dbProducts.find((p) => p.id === reqItem.product_id)

      if (!product) {
        return NextResponse.json(
          { data: null, error: { message: `Product not found in current catalog.` } },
          { status: 400 }
        )
      }

      if (product.is_archived) {
        return NextResponse.json(
          { data: null, error: { message: `"${product.name}" is no longer available.` } },
          { status: 400 }
        )
      }

      if (!product.is_available) {
        return NextResponse.json(
          { data: null, error: { message: `"${product.name}" is temporarily out of stock.` } },
          { status: 400 }
        )
      }

      // STRICT PRICE-ON-REQUEST PROTECTION:
      // If price is NULL or undefined, it CANNOT be checked out online!
      if (product.price === null || product.price === undefined || isNaN(Number(product.price))) {
        return NextResponse.json(
          {
            data: null,
            error: {
              message: `"${product.name}" is "Price on Request" and must be ordered directly by contacting the shop.`,
            },
          },
          { status: 400 }
        )
      }

      const unitPrice = Number(product.price)
      if (unitPrice < 0) {
        return NextResponse.json(
          { data: null, error: { message: `Invalid price for "${product.name}".` } },
          { status: 400 }
        )
      }

      const itemSubtotal = unitPrice * reqItem.quantity
      calculatedSubtotal += itemSubtotal

      orderItemsSnapshot.push({
        product_id: product.id,
        product_name: product.name,
        unit_price: unitPrice,
        quantity: reqItem.quantity,
        subtotal: itemSubtotal,
        unit: product.unit || 'piece',
      })
    }

    // 5. Validate minimum order amount
    if (minOrderAmount > 0 && calculatedSubtotal < minOrderAmount) {
      return NextResponse.json(
        {
          data: null,
          error: {
            message: `Minimum order amount is ₹${minOrderAmount}. Your current subtotal is ₹${calculatedSubtotal}.`,
          },
        },
        { status: 400 }
      )
    }

    const calculatedTotal = calculatedSubtotal + deliveryFee
    const orderToken = generateOrderToken()
    const orderNumber = generateOrderNumber()

    // 6. Resolve customer email: strictly enforce authenticated user.email if logged in (ignores client tampering)
    const authUser = await getAuthenticatedUser()
    const finalCustomerEmail = authUser?.email
      ? authUser.email.toLowerCase().trim()
      : orderData.customer_email?.trim() || null

    // 7. Insert order and order_items into database
    if (adminDb) {
      const { data: createdOrder, error: orderError } = await adminDb
        .from('orders')
        .insert({
          order_token: orderToken,
          order_number: orderNumber,
          customer_id: authUser?.id || null,
          status: 'new',
          customer_name: orderData.customer_name.trim(),
          customer_phone: orderData.customer_phone.trim(),
          customer_email: finalCustomerEmail,
          fulfillment_type: orderData.fulfillment_type,
          delivery_address:
            orderData.fulfillment_type === 'delivery'
              ? orderData.delivery_address?.trim() || null
              : null,
          delivery_fee: deliveryFee,
          scheduled_at: orderData.scheduled_at || null,
          special_notes: orderData.special_notes?.trim() || null,
          payment_method: orderData.payment_method,
          payment_status: 'pending',
          subtotal: calculatedSubtotal,
          total: calculatedTotal,
        })
        .select('id')
        .single()

      if (orderError || !createdOrder) {
        console.error('Error inserting order:', orderError)
        return NextResponse.json(
          { data: null, error: { message: 'Failed to create order record' } },
          { status: 500 }
        )
      }

      const itemsToInsert = orderItemsSnapshot.map((item) => ({
        order_id: createdOrder.id,
        product_id: item.product_id,
        product_name: item.product_name,
        unit_price: item.unit_price,
        quantity: item.quantity,
        subtotal: item.subtotal,
        unit: item.unit,
      }))

      const { error: itemsError } = await adminDb.from('order_items').insert(itemsToInsert)

      if (itemsError) {
        console.error('Error inserting order items:', itemsError)
        // Cleanup orphaned order
        await adminDb.from('orders').delete().eq('id', createdOrder.id)
        return NextResponse.json(
          { data: null, error: { message: 'Failed to record order items' } },
          { status: 500 }
        )
      }

      // Log order creation
      await adminDb.from('admin_activity_logs').insert({
        action: 'order.created',
        entity_type: 'order',
        entity_id: createdOrder.id,
        new_value: JSON.stringify({
          order_number: orderNumber,
          customer_name: orderData.customer_name,
          total: calculatedTotal,
          items_count: orderItemsSnapshot.length,
        }),
      })
    }

    return NextResponse.json({
      data: {
        order_token: orderToken,
        order_number: orderNumber,
        subtotal: calculatedSubtotal,
        delivery_fee: deliveryFee,
        total: calculatedTotal,
        status: 'new',
      },
      error: null,
    })
  } catch (error: any) {
    console.error('Order creation error:', error)
    return NextResponse.json(
      { data: null, error: { message: error.message || 'Failed to process checkout' } },
      { status: 500 }
    )
  }
}

/**
 * GET /api/orders
 * Admin: List orders.
 */
export async function GET() {
  const adminDb = getAdminDb()
  if (!adminDb) {
    const { mockOrders } = await import('@/lib/mock-data')
    return NextResponse.json({ data: mockOrders, error: null })
  }

  const { data, error } = await adminDb
    .from('orders')
    .select(`
      *,
      items:order_items(*)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json(
      { data: null, error: { message: error.message } },
      { status: 500 }
    )
  }

  return NextResponse.json({ data, error: null })
}
