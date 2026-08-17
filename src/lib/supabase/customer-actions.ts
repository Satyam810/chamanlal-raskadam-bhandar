'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Order, Profile, Product } from '@/types'
import { getProducts } from '@/lib/supabase/queries'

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

    return {
      user: { id: user.id, email: user.email },
      profile: profile
        ? {
            id: profile.id,
            role: profile.role,
            full_name: profile.full_name,
            avatar_url: profile.avatar_url,
            phone: profile.phone ?? null,
            address: profile.address ?? null,
            created_at: profile.created_at,
            updated_at: profile.updated_at,
          }
        : null,
    }
  } catch (err) {
    console.error('Error fetching customer profile:', err)
    return { user: null, profile: null }
  }
}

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

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    }

    if (formData.full_name !== undefined) updates.full_name = formData.full_name.trim()
    if (formData.phone !== undefined) updates.phone = formData.phone.trim()
    if (formData.address !== undefined) updates.address = formData.address.trim()

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to update profile' }
  }
}

/**
 * Get all orders placed by the currently authenticated customer.
 * Securely matched against user email, phone, or customer_id.
 */
export async function getCustomerOrders(): Promise<Order[]> {
  try {
    const supabase = await getAuthClient()
    if (!supabase) return []

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr || !user || !user.email) return []

    // Fetch profile to also check phone if present
    const { data: profile } = await supabase
      .from('profiles')
      .select('phone')
      .eq('id', user.id)
      .maybeSingle()

    let query = supabase
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `)
      .order('created_at', { ascending: false })

    const userEmail = user.email.toLowerCase().trim()

    if (profile?.phone) {
      query = query.or(`customer_email.ilike.${userEmail},customer_phone.eq.${profile.phone}`)
    } else {
      query = query.ilike('customer_email', userEmail)
    }

    const { data, error } = await query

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
 * Verifies that the order belongs to the requesting customer.
 */
export async function getCustomerOrderById(idOrToken: string): Promise<Order | null> {
  try {
    const supabase = await getAuthClient()
    if (!supabase) return null

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr || !user || !user.email) return null

    const { data: profile } = await supabase
      .from('profiles')
      .select('phone')
      .eq('id', user.id)
      .maybeSingle()

    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrToken)

    let query = supabase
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

    // Ownership security verification
    const matchesEmail = row.customer_email?.toLowerCase() === user.email?.toLowerCase()
    const matchesPhone = profile?.phone && row.customer_phone === profile.phone

    if (!matchesEmail && !matchesPhone) {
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
