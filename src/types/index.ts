// ============================================================
// Chamanlal Raskadam Bhandar — Core TypeScript Types
// ============================================================

// ----------------------------------------------------------
// Enumerations
// ----------------------------------------------------------

export type UserRole = 'owner' | 'manager' | 'staff' | 'customer'

export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled'

export type FulfillmentType = 'pickup' | 'delivery'

export type PaymentStatus = 'pending' | 'paid' | 'refunded'

export type ShopStatus = 'open' | 'closed' | 'temporarily_closed'

// ----------------------------------------------------------
// User / Profile
// ----------------------------------------------------------

export interface Profile {
  id: string
  role: UserRole
  full_name: string | null
  avatar_url: string | null
  phone?: string | null
  address?: string | null
  created_at: string
  updated_at: string
}

// ----------------------------------------------------------
// Category
// ----------------------------------------------------------

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  sort_order: number
  is_active: boolean
  created_at: string
  updated_at: string
}

// ----------------------------------------------------------
// Product Image
// ----------------------------------------------------------

export interface ProductImage {
  id: string
  product_id: string
  url: string
  alt_text: string | null
  is_primary: boolean
  sort_order: number
  created_at: string
}

// ----------------------------------------------------------
// Product
// ----------------------------------------------------------

export interface Product {
  id: string
  category_id: string | null
  name: string
  slug: string
  description: string | null
  price: number | null        // null = price not set yet
  unit: string                // 'piece', 'kg', '250g', 'dozen', etc.
  is_available: boolean
  is_featured: boolean
  sort_order: number
  is_archived: boolean
  archived_at: string | null
  created_at: string
  updated_at: string
  // Joined
  category?: Category
  images?: ProductImage[]
  primary_image?: ProductImage | null
}

// ----------------------------------------------------------
// Order Item (price snapshot at purchase time)
// ----------------------------------------------------------

export interface OrderItem {
  id: string
  order_id: string
  product_id: string | null   // nullable — product may be archived
  product_name: string        // snapshot
  unit_price: number          // snapshot — NEVER recalculate from current product
  quantity: number
  subtotal: number            // unit_price * quantity — pre-calculated, immutable
  unit: string                // snapshot
  created_at: string
}

// ----------------------------------------------------------
// Order
// ----------------------------------------------------------

export interface Order {
  id: string
  order_token: string         // non-guessable token for customer URL
  order_number: string        // human-readable (e.g. CRB-2024-0001)
  status: OrderStatus
  customer_name: string
  customer_phone: string
  customer_email: string | null
  fulfillment_type: FulfillmentType
  delivery_address: string | null
  delivery_fee: number
  scheduled_at: string | null
  special_notes: string | null
  payment_method: string | null
  payment_status: PaymentStatus
  subtotal: number            // snapshot
  total: number               // snapshot
  cancelled_reason: string | null
  created_at: string
  updated_at: string
  confirmed_at: string | null
  completed_at: string | null
  // Joined
  items?: OrderItem[]
}

// ----------------------------------------------------------
// Business Settings (typed, single canonical row)
// ----------------------------------------------------------

export interface BusinessSettings {
  id: string
  shop_name: string
  tagline: string | null
  mobile: string | null
  whatsapp: string | null
  email: string | null
  address: string | null
  google_maps_url: string | null
  instagram_url: string | null
  facebook_url: string | null
  shop_status: ShopStatus
  closure_message: string | null
  delivery_enabled: boolean
  delivery_fee: number
  min_order_amount: number
  payment_methods: string[]   // configurable array
  updated_at: string
  updated_by: string | null
}

// ----------------------------------------------------------
// Business Hours
// ----------------------------------------------------------

export interface BusinessHour {
  id: string
  day_of_week: number         // 0=Sunday ... 6=Saturday
  is_open: boolean
  open_time: string | null    // e.g. "09:00"
  close_time: string | null   // e.g. "21:00"
}

// ----------------------------------------------------------
// Store Closure
// ----------------------------------------------------------

export interface StoreClosure {
  id: string
  closure_date: string        // ISO date
  reason: string | null
  created_by: string | null
  created_at: string
}

// ----------------------------------------------------------
// Admin Activity Log
// ----------------------------------------------------------

export interface AdminActivityLog {
  id: string
  actor_id: string | null
  action: string              // e.g. 'product.price_changed'
  entity_type: string | null  // e.g. 'product'
  entity_id: string | null
  old_value: Record<string, unknown> | null
  new_value: Record<string, unknown> | null
  metadata: Record<string, unknown> | null
  ip_address: string | null
  created_at: string
  // Joined
  actor?: Profile
}

// ----------------------------------------------------------
// Cart (client-side only)
// ----------------------------------------------------------

export interface CartItem {
  product_id: string
  product_name: string
  unit_price: number | null
  quantity: number
  unit: string
  image_url: string | null
  slug: string
}

export interface Cart {
  items: CartItem[]
  total: number
  item_count: number
}

// ----------------------------------------------------------
// Checkout Form
// ----------------------------------------------------------

export interface CheckoutFormData {
  customer_name: string
  customer_phone: string
  customer_email?: string
  fulfillment_type: FulfillmentType
  delivery_address?: string
  scheduled_at?: string
  special_notes?: string
  payment_method: string
}

// ----------------------------------------------------------
// API Response Shapes
// ----------------------------------------------------------

export interface ApiSuccess<T> {
  data: T
  error: null
}

export interface ApiError {
  data: null
  error: {
    message: string
    code?: string
  }
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

// ----------------------------------------------------------
// Admin Dashboard Stats
// ----------------------------------------------------------

export interface DashboardStats {
  today_orders: number
  new_orders: number
  confirmed_orders: number
  preparing_orders: number
  ready_orders: number
  completed_today: number
  cancelled_today: number
  today_revenue: number
}

// ----------------------------------------------------------
// Pagination
// ----------------------------------------------------------

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

// ----------------------------------------------------------
// Filter / Query Params
// ----------------------------------------------------------

export interface ProductFilters {
  category_slug?: string
  is_available?: boolean
  is_featured?: boolean
  search?: string
}

export interface OrderFilters {
  status?: OrderStatus
  search?: string
  date_from?: string
  date_to?: string
  fulfillment_type?: FulfillmentType
}
