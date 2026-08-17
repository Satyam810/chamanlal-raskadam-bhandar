import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type {
  BusinessSettings,
  BusinessHour,
  StoreClosure,
  Category,
  Product,
  ProductImage,
} from '@/types'
import {
  mockBusinessSettings,
  mockBusinessHours,
  mockCategories,
  mockProducts,
  mockFeaturedProducts,
} from '@/lib/mock-data'

/**
 * Creates an unauthenticated / public Supabase client for reading public data.
 */
function getPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key || url.includes('placeholder')) {
    return null
  }
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/**
 * Creates a server-only admin Supabase client (using service role) to read tables like business_settings.
 */
function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key || url.includes('placeholder') || key.includes('placeholder')) {
    return null
  }
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

// ----------------------------------------------------------
// 1. Business Settings
// ----------------------------------------------------------

export async function getBusinessSettings(): Promise<BusinessSettings> {
  try {
    const client = getAdminClient() || getPublicClient()
    if (!client) return mockBusinessSettings

    const { data, error } = await client
      .from('business_settings')
      .select('*')
      .limit(1)
      .maybeSingle()

    if (error || !data) {
      return mockBusinessSettings
    }

    let paymentMethods: string[] = []
    if (Array.isArray(data.payment_methods)) {
      paymentMethods = data.payment_methods
    } else if (typeof data.payment_methods === 'string') {
      try {
        paymentMethods = JSON.parse(data.payment_methods)
      } catch {
        paymentMethods = ['cash']
      }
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
      delivery_enabled: data.delivery_enabled ?? mockBusinessSettings.delivery_enabled,
      delivery_fee: Number(data.delivery_fee ?? mockBusinessSettings.delivery_fee),
      min_order_amount: Number(data.min_order_amount ?? mockBusinessSettings.min_order_amount),
      payment_methods: paymentMethods.length > 0 ? paymentMethods : mockBusinessSettings.payment_methods,
      updated_at: data.updated_at ?? new Date().toISOString(),
      updated_by: data.updated_by ?? null,
    }
  } catch {
    return mockBusinessSettings
  }
}

// ----------------------------------------------------------
// 2. Business Hours
// ----------------------------------------------------------

export async function getBusinessHours(): Promise<BusinessHour[]> {
  try {
    const client = getPublicClient() || getAdminClient()
    if (!client) return mockBusinessHours

    const { data, error } = await client
      .from('business_hours')
      .select('*')
      .order('day_of_week', { ascending: true })

    if (error || !data || data.length === 0) {
      return mockBusinessHours
    }

    return data.map((row: any) => ({
      id: row.id,
      day_of_week: row.day_of_week,
      is_open: Boolean(row.is_open),
      open_time: row.open_time,
      close_time: row.close_time,
    }))
  } catch {
    return mockBusinessHours
  }
}

// ----------------------------------------------------------
// 3. Store Closures
// ----------------------------------------------------------

export async function getStoreClosures(): Promise<StoreClosure[]> {
  try {
    const client = getPublicClient() || getAdminClient()
    if (!client) return []

    const { data, error } = await client
      .from('store_closures')
      .select('*')
      .order('closure_date', { ascending: true })

    if (error || !data) {
      return []
    }

    return data.map((row: any) => ({
      id: row.id,
      closure_date: row.closure_date,
      reason: row.reason,
      created_by: row.created_by,
      created_at: row.created_at,
    }))
  } catch {
    return []
  }
}

// ----------------------------------------------------------
// 4. Categories
// ----------------------------------------------------------

export async function getCategories(): Promise<Category[]> {
  try {
    const client = getPublicClient() || getAdminClient()
    if (!client) return mockCategories

    const { data, error } = await client
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })

    if (error || !data || data.length === 0) {
      return mockCategories
    }

    return data.map((row: any) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      image_url: row.image_url,
      sort_order: row.sort_order,
      is_active: row.is_active,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }))
  } catch {
    return mockCategories
  }
}

// ----------------------------------------------------------
// Helper: Map raw DB product to typed Product
// ----------------------------------------------------------

function mapProduct(row: any): Product {
  const images: ProductImage[] = Array.isArray(row.images)
    ? row.images.map((img: any) => ({
        id: img.id,
        product_id: img.product_id,
        url: img.url,
        alt_text: img.alt_text,
        is_primary: Boolean(img.is_primary),
        sort_order: img.sort_order ?? 0,
        created_at: img.created_at,
      }))
    : []

  const primaryImage =
    images.find((img) => img.is_primary) || images[0] || null

  let category: Category | undefined = undefined
  if (row.category && typeof row.category === 'object' && row.category.id) {
    category = {
      id: row.category.id,
      name: row.category.name,
      slug: row.category.slug,
      description: row.category.description,
      image_url: row.category.image_url,
      sort_order: row.category.sort_order,
      is_active: row.category.is_active,
      created_at: row.category.created_at,
      updated_at: row.category.updated_at,
    }
  }

  return {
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
    category,
    images,
    primary_image: primaryImage,
  }
}

// ----------------------------------------------------------
// 5. Products
// ----------------------------------------------------------

export interface GetProductsOptions {
  categorySlug?: string
  featuredOnly?: boolean
  availableOnly?: boolean
  search?: string
  limit?: number
}

export async function getProducts(options?: GetProductsOptions): Promise<Product[]> {
  try {
    const client = getPublicClient() || getAdminClient()
    if (!client) {
      return filterMockProducts(options)
    }

    let query = client
      .from('products')
      .select(`
        *,
        category:categories(*),
        images:product_images(*)
      `)
      .eq('is_archived', false)
      .order('sort_order', { ascending: true })

    if (options?.featuredOnly) {
      query = query.eq('is_featured', true)
    }

    if (options?.availableOnly) {
      query = query.eq('is_available', true)
    }

    if (options?.limit) {
      query = query.limit(options.limit)
    }

    const { data, error } = await query

    if (error || !data || data.length === 0) {
      return filterMockProducts(options)
    }

    let mapped = data.map(mapProduct)

    if (options?.categorySlug && options.categorySlug !== 'all') {
      mapped = mapped.filter((p) => p.category?.slug === options.categorySlug)
    }

    if (options?.search?.trim()) {
      const q = options.search.toLowerCase().trim()
      mapped = mapped.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description?.toLowerCase().includes(q) ?? false)
      )
    }

    return mapped
  } catch {
    return filterMockProducts(options)
  }
}

function filterMockProducts(options?: GetProductsOptions): Product[] {
  let products = mockProducts.filter((p) => !p.is_archived)

  if (options?.availableOnly) {
    products = products.filter((p) => p.is_available)
  }

  if (options?.featuredOnly) {
    products = products.filter((p) => p.is_featured)
  }

  if (options?.categorySlug && options.categorySlug !== 'all') {
    const cat = mockCategories.find((c) => c.slug === options.categorySlug)
    if (cat) {
      products = products.filter((p) => p.category_id === cat.id)
    }
  }

  if (options?.search?.trim()) {
    const q = options.search.toLowerCase().trim()
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description?.toLowerCase().includes(q) ?? false)
    )
  }

  if (options?.limit) {
    products = products.slice(0, options.limit)
  }

  return products
}

// ----------------------------------------------------------
// 6. Featured Products
// ----------------------------------------------------------

export async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const products = await getProducts({ featuredOnly: true, availableOnly: true })
    if (products.length > 0) return products
    return mockFeaturedProducts
  } catch {
    return mockFeaturedProducts
  }
}

// ----------------------------------------------------------
// 7. Single Product by Slug
// ----------------------------------------------------------

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const client = getPublicClient() || getAdminClient()
    if (!client) {
      return mockProducts.find((p) => p.slug === slug) ?? null
    }

    const { data, error } = await client
      .from('products')
      .select(`
        *,
        category:categories(*),
        images:product_images(*)
      `)
      .eq('slug', slug)
      .eq('is_archived', false)
      .maybeSingle()

    if (error || !data) {
      return mockProducts.find((p) => p.slug === slug) ?? null
    }

    return mapProduct(data)
  } catch {
    return mockProducts.find((p) => p.slug === slug) ?? null
  }
}
