/**
 * Mock data for Phase 1 development.
 * Replace these with Supabase queries in Phase 2.
 *
 * All data is clearly identifiable as placeholder content.
 * No real business facts are invented.
 */

import type {
  BusinessSettings,
  BusinessHour,
  Category,
  Product,
  Order,
  OrderItem,
  DashboardStats,
} from '@/types'

// ============================================================
// Business Settings
// ============================================================

export const mockBusinessSettings: BusinessSettings = {
  id: 'mock-settings-1',
  shop_name: 'Chamanlal Raskadam Bhandar',
  tagline: 'Freshly Made, Every Single Day',
  mobile: null, // To be filled by admin
  whatsapp: null, // To be filled by admin
  email: null, // To be filled by admin
  address: 'Dalsingsarai-Samastipur Road, Dalsingsarai, Bihar',
  google_maps_url: 'https://www.google.com/maps/search/?api=1&query=Chamanlal+Raskadam+Bhandar,+Dalsingsarai,+Bihar',
  instagram_url: null, // To be added by admin
  facebook_url: null, // To be added by admin
  shop_status: 'open',
  closure_message: null,
  delivery_enabled: false,
  delivery_fee: 0,
  min_order_amount: 0,
  payment_methods: ['cash'],
  updated_at: new Date().toISOString(),
  updated_by: null,
}

// ============================================================
// Business Hours
// ============================================================

export const mockBusinessHours: BusinessHour[] = [
  { id: 'bh-0', day_of_week: 0, is_open: false, open_time: null, close_time: null },
  { id: 'bh-1', day_of_week: 1, is_open: true, open_time: '08:00', close_time: '21:00' },
  { id: 'bh-2', day_of_week: 2, is_open: true, open_time: '08:00', close_time: '21:00' },
  { id: 'bh-3', day_of_week: 3, is_open: true, open_time: '08:00', close_time: '21:00' },
  { id: 'bh-4', day_of_week: 4, is_open: true, open_time: '08:00', close_time: '21:00' },
  { id: 'bh-5', day_of_week: 5, is_open: true, open_time: '08:00', close_time: '21:00' },
  { id: 'bh-6', day_of_week: 6, is_open: true, open_time: '08:00', close_time: '21:00' },
]

// ============================================================
// Categories
// ============================================================

export const mockCategories: Category[] = [
  {
    id: 'cat-1',
    name: 'Raskadam',
    slug: 'raskadam',
    description: 'Our signature fresh-daily specialty — the sweet that made us famous',
    image_url: '/images/sweets/raskadam.jpg',
    sort_order: 1,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cat-2',
    name: 'Ladoo',
    slug: 'ladoo',
    description: 'Traditional round sweets in a variety of flavors',
    image_url: '/images/sweets/ladoo.jpg',
    sort_order: 2,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cat-3',
    name: 'Barfi',
    slug: 'barfi',
    description: 'Milk-solid fudge sweets in classic and festive varieties',
    image_url: '/images/sweets/barfi.jpg',
    sort_order: 3,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cat-4',
    name: 'Gulab Jamun',
    slug: 'gulab-jamun',
    description: 'Soft milk-solid dumplings in fragrant sugar syrup',
    image_url: '/images/sweets/gulab-jamun.jpg',
    sort_order: 4,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cat-5',
    name: 'Jalebi',
    slug: 'jalebi',
    description: 'Crispy deep-fried spirals soaked in sugar syrup',
    image_url: '/images/sweets/jalebi.jpg',
    sort_order: 5,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'cat-6',
    name: 'Seasonal Specials',
    slug: 'seasonal-specials',
    description: 'Festival and seasonal sweet offerings',
    image_url: null,
    sort_order: 6,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

// ============================================================
// Products
// Note: Prices are null — admin will set real prices via dashboard
// Images are development placeholders — admin will replace with real photos
// ============================================================

export const mockProducts: Product[] = [
  {
    id: 'prod-1',
    category_id: 'cat-1',
    name: 'Raskadam',
    slug: 'raskadam',
    description:
      'Our signature sweet — prepared fresh every morning. Soft, moist, and perfectly balanced in sweetness. The sweet that Chamanlal Raskadam Bhandar is known for.',
    price: null, // Admin to set
    unit: 'piece',
    is_available: true,
    is_featured: true,
    sort_order: 1,
    is_archived: false,
    archived_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    images: [
      {
        id: 'img-1',
        product_id: 'prod-1',
        url: '/images/sweets/raskadam.jpg',
        alt_text: 'Raskadam — Signature sweet of Chamanlal Raskadam Bhandar [Placeholder Image]',
        is_primary: true,
        sort_order: 0,
        created_at: new Date().toISOString(),
      },
    ],
  },
  {
    id: 'prod-2',
    category_id: 'cat-2',
    name: 'Besan Ladoo',
    slug: 'besan-ladoo',
    description:
      'Traditional gram flour ladoo made with care. Richly flavored with cardamom and finished with slivered pistachios.',
    price: null, // Admin to set
    unit: 'piece',
    is_available: true,
    is_featured: true,
    sort_order: 1,
    is_archived: false,
    archived_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    images: [
      {
        id: 'img-2',
        product_id: 'prod-2',
        url: '/images/sweets/ladoo.jpg',
        alt_text: 'Besan Ladoo [Placeholder Image]',
        is_primary: true,
        sort_order: 0,
        created_at: new Date().toISOString(),
      },
    ],
  },
  {
    id: 'prod-3',
    category_id: 'cat-3',
    name: 'Kaju Barfi',
    slug: 'kaju-barfi',
    description:
      'Cashew nut fudge with silver vark topping. A festive favorite made with cashews and quality milk.',
    price: null, // Admin to set
    unit: 'piece',
    is_available: true,
    is_featured: true,
    sort_order: 1,
    is_archived: false,
    archived_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    images: [
      {
        id: 'img-3',
        product_id: 'prod-3',
        url: '/images/sweets/barfi.jpg',
        alt_text: 'Kaju Barfi [Placeholder Image]',
        is_primary: true,
        sort_order: 0,
        created_at: new Date().toISOString(),
      },
    ],
  },
  {
    id: 'prod-4',
    category_id: 'cat-4',
    name: 'Gulab Jamun',
    slug: 'gulab-jamun',
    description:
      'Melt-in-your-mouth milk-solid dumplings soaked in rose-scented sugar syrup. Served warm or at room temperature.',
    price: null, // Admin to set
    unit: 'piece',
    is_available: true,
    is_featured: false,
    sort_order: 1,
    is_archived: false,
    archived_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    images: [
      {
        id: 'img-4',
        product_id: 'prod-4',
        url: '/images/sweets/gulab-jamun.jpg',
        alt_text: 'Gulab Jamun [Placeholder Image]',
        is_primary: true,
        sort_order: 0,
        created_at: new Date().toISOString(),
      },
    ],
  },
  {
    id: 'prod-5',
    category_id: 'cat-5',
    name: 'Fresh Jalebi',
    slug: 'fresh-jalebi',
    description:
      'Crispy spirals of deep-fried batter soaked in warm saffron sugar syrup. Made fresh in small batches throughout the day.',
    price: null, // Admin to set
    unit: 'piece',
    is_available: true,
    is_featured: false,
    sort_order: 1,
    is_archived: false,
    archived_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    images: [
      {
        id: 'img-5',
        product_id: 'prod-5',
        url: '/images/sweets/jalebi.jpg',
        alt_text: 'Fresh Jalebi [Placeholder Image]',
        is_primary: true,
        sort_order: 0,
        created_at: new Date().toISOString(),
      },
    ],
  },
  {
    id: 'prod-6',
    category_id: 'cat-3',
    name: 'Khoya Barfi',
    slug: 'khoya-barfi',
    description:
      'Rich and creamy milk-solid barfi with a caramelized top, garnished with pistachios and saffron. A timeless classic.',
    price: null, // Admin to set
    unit: 'piece',
    is_available: true,
    is_featured: false,
    sort_order: 2,
    is_archived: false,
    archived_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    images: [
      {
        id: 'img-6',
        product_id: 'prod-6',
        url: '/images/sweets/khoya-barfi.jpg',
        alt_text: 'Khoya Barfi [Placeholder Image]',
        is_primary: true,
        sort_order: 0,
        created_at: new Date().toISOString(),
      },
    ],
  },
]

// Derived: featured products
export const mockFeaturedProducts = mockProducts
  .filter((p) => p.is_featured && p.is_available && !p.is_archived)
  .slice(0, 6)

// ============================================================
// Mock Orders (for admin dashboard demo)
// ============================================================

export const mockOrders: Order[] = [
  {
    id: 'order-1',
    order_token: 'mock-token-abc123',
    order_number: 'CRB-202601-0001',
    status: 'new',
    customer_name: '[Sample Customer]',
    customer_phone: '9XXXXXXXXX',
    customer_email: null,
    fulfillment_type: 'pickup',
    delivery_address: null,
    delivery_fee: 0,
    scheduled_at: null,
    special_notes: null,
    payment_method: 'cash',
    payment_status: 'pending',
    subtotal: 0,
    total: 0,
    cancelled_reason: null,
    confirmed_at: null,
    completed_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    items: [],
  },
]

// ============================================================
// Mock Dashboard Stats
// ============================================================

export const mockDashboardStats: DashboardStats = {
  today_orders: 0,
  new_orders: 0,
  confirmed_orders: 0,
  preparing_orders: 0,
  ready_orders: 0,
  completed_today: 0,
  cancelled_today: 0,
  today_revenue: 0,
}
