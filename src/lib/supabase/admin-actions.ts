'use server'

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type {
  Product,
  Category,
  BusinessSettings,
  BusinessHour,
  StoreClosure,
  Order,
  DashboardStats,
  ShopStatus,
} from '@/types'
import {
  mockProducts,
  mockCategories,
  mockBusinessSettings,
  mockBusinessHours,
  mockOrders,
  mockDashboardStats,
} from '@/lib/mock-data'

/**
 * Returns an authenticated server client or admin client (service role) for privileged admin operations.
 */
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
 * Verify caller has staff/admin role.
 */
async function verifyAdminAuth() {
  const client = await createClient()
  const { data: { user } } = await client.auth.getUser()
  if (!user) {
    return { authorized: false, user: null, role: null }
  }

  const adminDb = getAdminClient()
  if (!adminDb) {
    return { authorized: true, user, role: 'owner' }
  }

  const { data: profile } = await adminDb
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const role = profile?.role
  const isStaffOrAdmin = role === 'owner' || role === 'manager' || role === 'staff'
  return { authorized: isStaffOrAdmin, user, role }
}

/**
 * Log admin action into admin_activity_logs table.
 */
async function logActivity(action: string, entityType: string, entityId: string | null, details?: any) {
  try {
    const adminDb = getAdminClient()
    if (!adminDb) return
    const { user } = await verifyAdminAuth()

    await adminDb.from('admin_activity_logs').insert({
      actor_id: user?.id ?? null,
      action,
      entity_type: entityType,
      entity_id: entityId,
      new_value: details ? JSON.stringify(details) : null,
    })
  } catch (err) {
    console.error('Failed to log admin activity:', err)
  }
}

// ----------------------------------------------------------
// 1. Dashboard Stats & Recent Orders
// ----------------------------------------------------------

export async function getAdminDashboardStats(): Promise<DashboardStats> {
  try {
    const client = getAdminClient()
    if (!client) return mockDashboardStats

    const { data: orders, error } = await client
      .from('orders')
      .select('id, status, total, created_at')

    if (error || !orders || orders.length === 0) {
      return mockDashboardStats
    }

    const todayStr = new Date().toISOString().split('T')[0]
    const todayOrders = orders.filter((o) => o.created_at.startsWith(todayStr))
    const todayRevenue = todayOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)

    return {
      today_orders: todayOrders.length,
      today_revenue: todayRevenue,
      new_orders: orders.filter((o) => o.status === 'new').length,
      confirmed_orders: orders.filter((o) => o.status === 'confirmed').length,
      preparing_orders: orders.filter((o) => o.status === 'preparing').length,
      ready_orders: orders.filter((o) => o.status === 'ready').length,
      completed_today: todayOrders.filter((o) => o.status === 'completed').length,
      cancelled_today: todayOrders.filter((o) => o.status === 'cancelled').length,
    }
  } catch {
    return mockDashboardStats
  }
}

export async function getAdminRecentOrders(limit: number = 5): Promise<Order[]> {
  try {
    const client = getAdminClient()
    if (!client) return mockOrders.slice(0, limit)

    const { data, error } = await client
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error || !data || data.length === 0) {
      return mockOrders.slice(0, limit)
    }

    return data
  } catch {
    return mockOrders.slice(0, limit)
  }
}

// ----------------------------------------------------------
// 2. Product CRUD
// ----------------------------------------------------------

export async function getAdminProducts(): Promise<Product[]> {
  try {
    const client = getAdminClient()
    if (!client) return mockProducts

    const { data, error } = await client
      .from('products')
      .select(`
        *,
        category:categories(*),
        images:product_images(*)
      `)
      .order('sort_order', { ascending: true })

    if (error || !data || data.length === 0) {
      return mockProducts
    }

    return data.map((row: any) => ({
      id: row.id,
      category_id: row.category_id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      price: row.price !== null && row.price !== undefined ? Number(row.price) : null,
      unit: row.unit || 'piece',
      is_available: Boolean(row.is_available),
      is_featured: Boolean(row.is_featured),
      sort_order: row.sort_order ?? 0,
      is_archived: Boolean(row.is_archived),
      archived_at: row.archived_at,
      created_at: row.created_at,
      updated_at: row.updated_at,
      category: row.category || undefined,
      images: row.images || [],
      primary_image: row.images?.find((img: any) => img.is_primary) || row.images?.[0] || null,
    }))
  } catch {
    return mockProducts
  }
}

export async function getAdminProductById(id: string): Promise<Product | null> {
  try {
    const client = getAdminClient()
    if (!client) {
      return mockProducts.find((p) => p.id === id) ?? null
    }

    const { data, error } = await client
      .from('products')
      .select(`
        *,
        category:categories(*),
        images:product_images(*)
      `)
      .eq('id', id)
      .maybeSingle()

    if (error || !data) {
      return mockProducts.find((p) => p.id === id) ?? null
    }

    return {
      id: data.id,
      category_id: data.category_id,
      name: data.name,
      slug: data.slug,
      description: data.description,
      price: data.price !== null && data.price !== undefined ? Number(data.price) : null,
      unit: data.unit || 'piece',
      is_available: Boolean(data.is_available),
      is_featured: Boolean(data.is_featured),
      sort_order: data.sort_order ?? 0,
      is_archived: Boolean(data.is_archived),
      archived_at: data.archived_at,
      created_at: data.created_at,
      updated_at: data.updated_at,
      category: data.category || undefined,
      images: data.images || [],
      primary_image: data.images?.find((img: any) => img.is_primary) || data.images?.[0] || null,
    }
  } catch {
    return mockProducts.find((p) => p.id === id) ?? null
  }
}

export async function createProductAction(data: {
  name: string
  slug: string
  description?: string | null
  category_id?: string | null
  price?: number | null
  unit: string
  is_available: boolean
  is_featured: boolean
  image_url?: string | null
}) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true, message: 'Created in demo mode' }
  }

  const { data: createdProduct, error } = await client
    .from('products')
    .insert({
      name: data.name,
      slug: data.slug,
      description: data.description || null,
      category_id: data.category_id || null,
      price: data.price !== undefined && data.price !== null ? data.price : null,
      unit: data.unit || 'piece',
      is_available: data.is_available,
      is_featured: data.is_featured,
    })
    .select('id')
    .single()

  if (error) {
    return { success: false, error: error.message }
  }

  if (data.image_url && createdProduct?.id) {
    await client.from('product_images').insert({
      product_id: createdProduct.id,
      url: data.image_url,
      alt_text: data.name,
      is_primary: true,
      sort_order: 0,
    })
  }

  await logActivity('product.created', 'product', createdProduct?.id, { name: data.name })
  revalidatePath('/admin/products')
  revalidatePath('/menu')
  revalidatePath('/')
  return { success: true, id: createdProduct?.id }
}

export async function updateProductAction(
  id: string,
  data: {
    name: string
    slug: string
    description?: string | null
    category_id?: string | null
    price?: number | null
    unit: string
    is_available: boolean
    is_featured: boolean
    image_url?: string | null
  }
) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true, message: 'Updated in demo mode' }
  }

  const { error } = await client
    .from('products')
    .update({
      name: data.name,
      slug: data.slug,
      description: data.description || null,
      category_id: data.category_id || null,
      price: data.price !== undefined && data.price !== null ? data.price : null,
      unit: data.unit || 'piece',
      is_available: data.is_available,
      is_featured: data.is_featured,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) {
    return { success: false, error: error.message }
  }

  if (data.image_url) {
    const { data: existingImg } = await client
      .from('product_images')
      .select('id')
      .eq('product_id', id)
      .eq('is_primary', true)
      .maybeSingle()

    if (existingImg) {
      await client
        .from('product_images')
        .update({ url: data.image_url, alt_text: data.name })
        .eq('id', existingImg.id)
    } else {
      await client.from('product_images').insert({
        product_id: id,
        url: data.image_url,
        alt_text: data.name,
        is_primary: true,
        sort_order: 0,
      })
    }
  }

  await logActivity('product.updated', 'product', id, { name: data.name })
  revalidatePath('/admin/products')
  revalidatePath('/menu')
  revalidatePath('/')
  return { success: true }
}

export async function archiveProductAction(id: string) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true, message: 'Archived in demo mode' }
  }

  const { error } = await client
    .from('products')
    .update({
      is_archived: true,
      archived_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('product.archived', 'product', id)
  revalidatePath('/admin/products')
  revalidatePath('/menu')
  revalidatePath('/')
  return { success: true }
}

export async function toggleProductAvailabilityAction(id: string, is_available: boolean) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true }
  }

  const { error } = await client
    .from('products')
    .update({ is_available, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('product.availability_toggled', 'product', id, { is_available })
  revalidatePath('/admin/products')
  revalidatePath('/menu')
  revalidatePath('/')
  return { success: true }
}

export async function toggleProductFeaturedAction(id: string, is_featured: boolean) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true }
  }

  const { error } = await client
    .from('products')
    .update({ is_featured, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('product.featured_toggled', 'product', id, { is_featured })
  revalidatePath('/admin/products')
  revalidatePath('/menu')
  revalidatePath('/')
  return { success: true }
}

// ----------------------------------------------------------
// 3. Category CRUD
// ----------------------------------------------------------

export async function getAdminCategories(): Promise<Category[]> {
  try {
    const client = getAdminClient()
    if (!client) return mockCategories

    const { data, error } = await client
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error || !data || data.length === 0) {
      return mockCategories
    }

    return data
  } catch {
    return mockCategories
  }
}

export async function createCategoryAction(data: {
  name: string
  slug: string
  description?: string | null
  sort_order: number
  is_active: boolean
}) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true, message: 'Created in demo mode' }
  }

  const { data: created, error } = await client
    .from('categories')
    .insert({
      name: data.name,
      slug: data.slug,
      description: data.description || null,
      sort_order: data.sort_order ?? 0,
      is_active: data.is_active,
    })
    .select('id')
    .single()

  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('category.created', 'category', created?.id, { name: data.name })
  revalidatePath('/admin/categories')
  revalidatePath('/menu')
  return { success: true, id: created?.id }
}

export async function updateCategoryAction(
  id: string,
  data: {
    name: string
    slug: string
    description?: string | null
    sort_order: number
    is_active: boolean
  }
) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true, message: 'Updated in demo mode' }
  }

  const { error } = await client
    .from('categories')
    .update({
      name: data.name,
      slug: data.slug,
      description: data.description || null,
      sort_order: data.sort_order,
      is_active: data.is_active,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('category.updated', 'category', id, { name: data.name })
  revalidatePath('/admin/categories')
  revalidatePath('/menu')
  return { success: true }
}

export async function toggleCategoryActiveAction(id: string, is_active: boolean) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true }
  }

  const { error } = await client
    .from('categories')
    .update({ is_active, updated_at: new Date().toISOString() })
    .eq('id', id)

  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('category.status_toggled', 'category', id, { is_active })
  revalidatePath('/admin/categories')
  revalidatePath('/menu')
  return { success: true }
}

// ----------------------------------------------------------
// 4. Business Settings & Status
// ----------------------------------------------------------

export async function getAdminBusinessSettings(): Promise<BusinessSettings> {
  try {
    const client = getAdminClient()
    if (!client) return mockBusinessSettings

    const { data, error } = await client
      .from('business_settings')
      .select('*')
      .limit(1)
      .maybeSingle()

    if (error || !data) {
      return mockBusinessSettings
    }

    return {
      id: data.id,
      shop_name: data.shop_name ?? mockBusinessSettings.shop_name,
      tagline: data.tagline ?? mockBusinessSettings.tagline,
      mobile: data.mobile ?? mockBusinessSettings.mobile,
      whatsapp: data.whatsapp ?? mockBusinessSettings.whatsapp,
      email: data.email ?? mockBusinessSettings.email,
      address: data.address ?? mockBusinessSettings.address,
      google_maps_url: data.google_maps_url ?? mockBusinessSettings.google_maps_url,
      instagram_url: data.instagram_url ?? mockBusinessSettings.instagram_url,
      facebook_url: data.facebook_url ?? mockBusinessSettings.facebook_url,
      shop_status: data.shop_status ?? mockBusinessSettings.shop_status,
      closure_message: data.closure_message ?? mockBusinessSettings.closure_message,
      delivery_enabled: Boolean(data.delivery_enabled),
      delivery_fee: Number(data.delivery_fee ?? 0),
      min_order_amount: Number(data.min_order_amount ?? 0),
      payment_methods: Array.isArray(data.payment_methods)
        ? data.payment_methods
        : ['cash'],
      updated_at: data.updated_at ?? new Date().toISOString(),
      updated_by: data.updated_by ?? null,
    }
  } catch {
    return mockBusinessSettings
  }
}

export async function updateBusinessSettingsAction(data: Partial<BusinessSettings>) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true, message: 'Updated in demo mode' }
  }

  const current = await getAdminBusinessSettings()

  const { error } = await client
    .from('business_settings')
    .update({
      shop_name: data.shop_name ?? current.shop_name,
      tagline: data.tagline ?? current.tagline,
      mobile: data.mobile ?? current.mobile,
      whatsapp: data.whatsapp ?? current.whatsapp,
      email: data.email ?? current.email,
      address: data.address ?? current.address,
      google_maps_url: data.google_maps_url ?? current.google_maps_url,
      instagram_url: data.instagram_url ?? current.instagram_url,
      facebook_url: data.facebook_url ?? current.facebook_url,
      delivery_enabled: data.delivery_enabled ?? current.delivery_enabled,
      delivery_fee: data.delivery_fee !== undefined ? data.delivery_fee : current.delivery_fee,
      min_order_amount: data.min_order_amount !== undefined ? data.min_order_amount : current.min_order_amount,
      updated_at: new Date().toISOString(),
    })
    .eq('id', current.id)

  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('settings.updated', 'business_settings', current.id, data)
  revalidatePath('/admin/settings')
  revalidatePath('/')
  return { success: true }
}

export async function updateShopStatusAction(shop_status: ShopStatus, closure_message?: string | null) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true, message: 'Status updated (demo mode)' }
  }

  const current = await getAdminBusinessSettings()

  const { error } = await client
    .from('business_settings')
    .update({
      shop_status,
      closure_message: closure_message ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', current.id)

  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('settings.shop_status_changed', 'business_settings', current.id, {
    shop_status,
    closure_message,
  })
  revalidatePath('/admin')
  revalidatePath('/admin/settings/status')
  revalidatePath('/menu')
  revalidatePath('/')
  return { success: true }
}

// ----------------------------------------------------------
// 5. Business Hours & Closures
// ----------------------------------------------------------

export async function getAdminBusinessHours(): Promise<BusinessHour[]> {
  try {
    const client = getAdminClient()
    if (!client) return mockBusinessHours

    const { data, error } = await client
      .from('business_hours')
      .select('*')
      .order('day_of_week', { ascending: true })

    if (error || !data || data.length === 0) {
      return mockBusinessHours
    }

    return data.map((r: any) => ({
      id: r.id,
      day_of_week: r.day_of_week,
      is_open: Boolean(r.is_open),
      open_time: r.open_time,
      close_time: r.close_time,
    }))
  } catch {
    return mockBusinessHours
  }
}

export async function updateBusinessHoursAction(hours: BusinessHour[]) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true, message: 'Updated in demo mode' }
  }

  for (const h of hours) {
    await client
      .from('business_hours')
      .update({
        is_open: h.is_open,
        open_time: h.is_open ? h.open_time : null,
        close_time: h.is_open ? h.close_time : null,
      })
      .eq('day_of_week', h.day_of_week)
  }

  await logActivity('settings.business_hours_updated', 'business_hours', null, { hours })
  revalidatePath('/admin/settings/hours')
  revalidatePath('/contact')
  revalidatePath('/')
  return { success: true }
}

export async function getAdminStoreClosures(): Promise<StoreClosure[]> {
  try {
    const client = getAdminClient()
    if (!client) return []

    const { data, error } = await client
      .from('store_closures')
      .select('*')
      .order('closure_date', { ascending: true })

    if (error || !data) return []
    return data
  } catch {
    return []
  }
}

export async function addStoreClosureAction(closure_date: string, reason?: string) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true }
  }

  const { error } = await client.from('store_closures').insert({
    closure_date,
    reason: reason || null,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('store_closures.added', 'store_closure', null, { closure_date, reason })
  revalidatePath('/admin/settings/status')
  return { success: true }
}

export async function deleteStoreClosureAction(id: string) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) return { success: true }

  const { error } = await client.from('store_closures').delete().eq('id', id)
  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('store_closures.deleted', 'store_closure', id)
  revalidatePath('/admin/settings/status')
  return { success: true }
}

// ----------------------------------------------------------
// 6. Orders (Read-Only for Admin Dashboard)
// ----------------------------------------------------------

export async function getAdminOrders(statusFilter?: string): Promise<Order[]> {
  try {
    const client = getAdminClient()
    if (!client) {
      if (statusFilter && statusFilter !== 'all') {
        return mockOrders.filter((o) => o.status === statusFilter)
      }
      return mockOrders
    }

    let query = client
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `)
      .order('created_at', { ascending: false })

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter)
    }

    const { data, error } = await query

    if (error || !data || data.length === 0) {
      if (statusFilter && statusFilter !== 'all') {
        return mockOrders.filter((o) => o.status === statusFilter)
      }
      return mockOrders
    }

    return data
  } catch {
    return mockOrders
  }
}

export async function getAdminOrderById(id: string): Promise<Order | null> {
  try {
    const client = getAdminClient()
    if (!client) {
      return mockOrders.find((o) => o.id === id) ?? null
    }

    const { data, error } = await client
      .from('orders')
      .select(`
        *,
        items:order_items(*)
      `)
      .eq('id', id)
      .maybeSingle()

    if (error || !data) {
      return mockOrders.find((o) => o.id === id) ?? null
    }

    return data
  } catch {
    return mockOrders.find((o) => o.id === id) ?? null
  }
}

// ----------------------------------------------------------
// 7. Product Image Storage Upload
// ----------------------------------------------------------

export async function uploadProductImageAction(formData: FormData) {
  const { authorized } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const file = formData.get('file') as File | null
  if (!file) {
    return { success: false, error: 'No file provided' }
  }

  const client = getAdminClient()
  if (!client) {
    return {
      success: true,
      url: `/images/sweets/raskadam.jpg`,
      message: 'Demo upload successful',
    }
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const ext = file.name.split('.').pop() || 'jpg'
  const fileName = `product-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`

  const { data, error } = await client.storage
    .from('product-images')
    .upload(fileName, buffer, {
      contentType: file.type,
      upsert: true,
    })

  if (error) {
    // If bucket does not exist or upload failed, return safe error
    return { success: false, error: error.message }
  }

  const { data: publicUrlData } = client.storage
    .from('product-images')
    .getPublicUrl(data.path)

  return { success: true, url: publicUrlData.publicUrl }
}

export async function updateAdminOrderStatusAction(
  id: string,
  status: string,
  cancelled_reason?: string
) {
  const { authorized, user } = await verifyAdminAuth()
  if (!authorized) {
    return { success: false, error: 'Unauthorized' }
  }

  const client = getAdminClient()
  if (!client) {
    return { success: true, message: 'Status updated in demo mode' }
  }

  const { data: currentOrder } = await client
    .from('orders')
    .select('status')
    .eq('id', id)
    .single()

  const updatePayload: Record<string, any> = {
    status,
    updated_at: new Date().toISOString(),
  }

  if (status === 'confirmed') {
    updatePayload.confirmed_at = new Date().toISOString()
  } else if (status === 'completed') {
    updatePayload.completed_at = new Date().toISOString()
  } else if (status === 'cancelled') {
    updatePayload.cancelled_reason = cancelled_reason?.trim() || null
  }

  const { error } = await client.from('orders').update(updatePayload).eq('id', id)

  if (error) {
    return { success: false, error: error.message }
  }

  await logActivity('order.status_changed', 'order', id, {
    old_status: currentOrder?.status,
    new_status: status,
    cancelled_reason,
  })

  revalidatePath('/admin/orders')
  revalidatePath(`/admin/orders/${id}`)
  revalidatePath('/admin')
  return { success: true }
}
