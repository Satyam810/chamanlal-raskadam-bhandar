'use server'

import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import type { Order, Profile, Product } from '@/types'
import { getProducts } from '@/lib/supabase/queries'

function getAdminClient() {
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
 * Creates an authenticated Supabase server client from cookies.
 */
async function getAuthClient() {
  const cookieStore = await cookies()
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey || url.includes('placeholder')) {
    return null
  }

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options)
        })
      },
    },
  })
}

/**
 * Get the current authenticated user's profile and session.
 */
export async function getCustomerProfile(): Promise<{
  user: { id: string; email?: string } | null
  profile: Profile | null
}> {
  try {
    const supabase = await getAuthClient()
    if (!supabase) return { user: null, profile: null }

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr || !user) return { user: null, profile: null }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()

    // Resolve name with fallback to auth metadata (e.g. from Google or Supabase Auth console)
    const metaFullName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.user_metadata?.display_name ||
      null

    let resolvedFullName = profile?.full_name || metaFullName || ''

    // If profile full_name is out-of-sync with newly updated auth metadata, synchronize it automatically
    if (metaFullName && profile && profile.full_name !== metaFullName) {
      resolvedFullName = metaFullName
      await supabase
        .from('profiles')
        .update({ full_name: metaFullName, updated_at: new Date().toISOString() })
        .eq('id', user.id)
    }

    const userPhone = user.user_metadata?.phone || null
    const userAddress = user.user_metadata?.address || null

    return {
      user: { id: user.id, email: user.email },
      profile: profile
        ? {
            id: profile.id,
            role: profile.role,
            full_name: resolvedFullName,
            avatar_url: profile.avatar_url,
            phone: userPhone,
            address: userAddress,
            created_at: profile.created_at,
            updated_at: profile.updated_at,
          }
        : {
            id: user.id,
            role: 'customer',
            full_name: resolvedFullName,
            avatar_url: user.user_metadata?.avatar_url || null,
            phone: userPhone,
            address: userAddress,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
    }
  } catch (err) {
    console.error('Error fetching customer profile:', err)
    return { user: null, profile: null }
  }
}

import { profileSchema } from '@/lib/validations'

/**
 * Update customer profile details (name, phone, address).
 * Strictly prevents role or ID changes.
 */
export async function updateCustomerProfileAction(formData: {
  full_name?: string
  phone?: string
  address?: string
}): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await getAuthClient()
    if (!supabase) return { success: false, error: 'Database client unavailable' }

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr || !user) return { success: false, error: 'Unauthorized' }

    // Validate inputs
    const parseResult = profileSchema.safeParse({
      full_name: formData.full_name || '',
      phone: formData.phone || '',
      address: formData.address || '',
    })

    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || 'Invalid profile information'
      return { success: false, error: firstError }
    }

    const { full_name, phone, address } = parseResult.data

    const metaUpdates: Record<string, any> = {}
    const profileUpdates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    }

    if (full_name) {
      profileUpdates.full_name = full_name
      metaUpdates.full_name = full_name
    }
    if (phone !== undefined) {
      metaUpdates.phone = phone
    }
    if (address !== undefined) {
      metaUpdates.address = address
    }

    // 1. Update Supabase Auth user metadata (always persists name, phone, address safely)
    if (Object.keys(metaUpdates).length > 0) {
      const { error: metaErr } = await supabase.auth.updateUser({
        data: metaUpdates,
      })
      if (metaErr) {
        console.error('Error updating user metadata:', metaErr)
      }
    }

    // 2. Update public.profiles table (strictly updating columns that exist in the table)
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle()

    if (!existingProfile) {
      const { error: insertErr } = await supabase.from('profiles').insert({
        id: user.id,
        role: 'customer',
        full_name: formData.full_name?.trim() || '',
      })
      if (insertErr) return { success: false, error: insertErr.message }
    } else {
      const { error } = await supabase
        .from('profiles')
        .update(profileUpdates)
        .eq('id', user.id)

      if (error) {
        return { success: false, error: error.message }
      }
    }

    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update profile' }
  }
}

/**
 * Get all orders placed by the currently authenticated customer.
 * Securely authorized strictly against the verified Supabase Auth user.email.
 */
export async function getCustomerOrders(): Promise<Order[]> {
  try {
    const authClient = await getAuthClient()
    if (!authClient) return []

    const {
      data: { user },
      error: userErr,
    } = await authClient.auth.getUser()
    if (userErr || !user || !user.email) return []

    const adminDb = getAdminClient()
    if (!adminDb) return []

    const userEmail = user.email.toLowerCase().trim()

    // Authoritative customer ownership check: customer_id = user.id (with fallback to verified customer_email for prior guest orders)
    const { data, error } = await adminDb
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `)
      .or(`customer_id.eq.${user.id},customer_email.ilike.${userEmail}`)
      .order('created_at', { ascending: false })

    if (error || !data) {
      return []
    }

    return data.map((row) => ({
      id: row.id,
      order_token: row.order_token,
      order_number: row.order_number,
      status: row.status,
      customer_name: row.customer_name,
      customer_phone: row.customer_phone,
      customer_email: row.customer_email,
      fulfillment_type: row.fulfillment_type,
      delivery_address: row.delivery_address,
      delivery_fee: Number(row.delivery_fee),
      scheduled_at: row.scheduled_at,
      special_notes: row.special_notes,
      payment_method: row.payment_method,
      payment_status: row.payment_status,
      subtotal: Number(row.subtotal),
      total: Number(row.total),
      cancelled_reason: row.cancelled_reason,
      confirmed_at: row.confirmed_at,
      completed_at: row.completed_at,
      created_at: row.created_at,
      updated_at: row.updated_at,
      items: Array.isArray(row.items)
        ? row.items.map((item: any) => ({
            id: item.id,
            order_id: item.order_id,
            product_id: item.product_id,
            product_name: item.product_name,
            unit_price: Number(item.unit_price),
            quantity: Number(item.quantity),
            subtotal: Number(item.subtotal),
            unit: item.unit,
            created_at: item.created_at,
          }))
        : [],
    }))
  } catch (err) {
    console.error('Error fetching customer orders:', err)
    return []
  }
}

/**
 * Get a specific order by ID or order_token for the authenticated customer.
 * Verifies that the order belongs strictly to the requesting customer's verified customer_id or email.
 */
export async function getCustomerOrderById(idOrToken: string): Promise<Order | null> {
  try {
    const authClient = await getAuthClient()
    if (!authClient) return null

    const {
      data: { user },
      error: userErr,
    } = await authClient.auth.getUser()
    if (userErr || !user || !user.email) return null

    const adminDb = getAdminClient()
    if (!adminDb) return null

    const userEmail = user.email.toLowerCase().trim()

    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrToken)

    let query = adminDb
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `)

    if (isUUID) {
      query = query.eq('id', idOrToken)
    } else {
      query = query.eq('order_token', idOrToken)
    }

    const { data: row, error } = await query.maybeSingle()

    if (error || !row) return null

    // Authoritative ownership check: customer_id = user.id, falling back to verified email for legacy/guest orders
    const isOwner =
      row.customer_id === user.id ||
      (row.customer_email && row.customer_email.toLowerCase().trim() === userEmail)

    if (!isOwner) {
      return null // Unauthorized access to someone else's order
    }

    return {
      id: row.id,
      order_token: row.order_token,
      order_number: row.order_number,
      status: row.status,
      customer_name: row.customer_name,
      customer_phone: row.customer_phone,
      customer_email: row.customer_email,
      fulfillment_type: row.fulfillment_type,
      delivery_address: row.delivery_address,
      delivery_fee: Number(row.delivery_fee),
      scheduled_at: row.scheduled_at,
      special_notes: row.special_notes,
      payment_method: row.payment_method,
      payment_status: row.payment_status,
      subtotal: Number(row.subtotal),
      total: Number(row.total),
      cancelled_reason: row.cancelled_reason,
      confirmed_at: row.confirmed_at,
      completed_at: row.completed_at,
      created_at: row.created_at,
      updated_at: row.updated_at,
      items: Array.isArray(row.items)
        ? row.items.map((item: any) => ({
            id: item.id,
            order_id: item.order_id,
            product_id: item.product_id,
            product_name: item.product_name,
            unit_price: Number(item.unit_price),
            quantity: Number(item.quantity),
            subtotal: Number(item.subtotal),
            unit: item.unit,
            created_at: item.created_at,
          }))
        : [],
    }
  } catch (err) {
    console.error('Error fetching customer order detail:', err)
    return null
  }
}

/**
 * Reorder helper: fetches CURRENT products and prices for items in past order.
 * Strictly uses current price and checks availability, avoiding stale prices.
 */
export async function getReorderItems(orderId: string): Promise<{
  validItems: { product: Product; quantity: number }[]
  unavailableCount: number
}> {
  try {
    const order = await getCustomerOrderById(orderId)
    if (!order || !order.items || order.items.length === 0) {
      return { validItems: [], unavailableCount: 0 }
    }

    const allProducts = await getProducts()
    const validItems: { product: Product; quantity: number }[] = []
    let unavailableCount = 0

    for (const item of order.items) {
      const liveProduct = allProducts.find(
        (p) =>
          p.id === item.product_id ||
          p.name.toLowerCase() === item.product_name.toLowerCase()
      )

      if (liveProduct && liveProduct.is_available && !liveProduct.is_archived && liveProduct.price !== null) {
        validItems.push({
          product: liveProduct,
          quantity: item.quantity,
        })
      } else {
        unavailableCount++
      }
    }

    return { validItems, unavailableCount }
  } catch (err) {
    console.error('Error preparing reorder items:', err)
    return { validItems: [], unavailableCount: 0 }
  }
}
