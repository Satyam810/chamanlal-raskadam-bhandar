import { z } from 'zod'

// Shared Indian Mobile Phone Regex (10 digits starting with 6, 7, 8, or 9)
export const indianPhoneRegex = /^[6-9]\d{9}$/

// ============================================================
// Customer Profile Validation
// ============================================================

export const profileSchema = z.object({
  full_name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name is too long'),
  phone: z
    .string()
    .regex(indianPhoneRegex, 'Please enter a valid 10-digit Indian mobile number (starts with 6, 7, 8, or 9)')
    .optional()
    .or(z.literal('')),
  address: z
    .string()
    .max(500, 'Address is too long')
    .optional()
    .or(z.literal('')),
})

export type ProfileFormValues = z.infer<typeof profileSchema>

// ============================================================
// Checkout / Order Validation
// ============================================================

export const checkoutSchema = z
  .object({
    customer_name: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name is too long'),
    customer_phone: z
      .string()
      .regex(indianPhoneRegex, 'Please enter a valid 10-digit Indian mobile number (starts with 6, 7, 8, or 9)'),
    customer_email: z
      .string()
      .email('Please enter a valid email address')
      .optional()
      .or(z.literal('')),
    fulfillment_type: z.enum(['pickup', 'delivery']),
    delivery_address: z.string().optional(),
    scheduled_at: z.string().optional(),
    special_notes: z
      .string()
      .max(500, 'Notes must be under 500 characters')
      .optional(),
    payment_method: z.string().min(1, 'Please select a payment method'),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillment_type === 'delivery' && !data.delivery_address?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Delivery address is required',
        path: ['delivery_address'],
      })
    }
  })

export type CheckoutFormValues = z.infer<typeof checkoutSchema>

// ============================================================
// Product Validation (Admin)
// ============================================================

export const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(200),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only')
    .min(2)
    .max(200),
  description: z.string().max(2000).optional(),
  category_id: z.string().uuid().optional().nullable(),
  price: z
    .number()
    .min(0, 'Price cannot be negative')
    .nullable()
    .optional(),
  unit: z.string().min(1).max(50),
  is_available: z.boolean(),
  is_featured: z.boolean(),
})

export type ProductFormValues = z.infer<typeof productSchema>

// ============================================================
// Category Validation (Admin)
// ============================================================

export const categorySchema = z.object({
  name: z.string().min(2).max(100),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens only')
    .min(2)
    .max(100),
  description: z.string().max(500).optional(),
  sort_order: z.number().int().min(0),
  is_active: z.boolean(),
})

export type CategoryFormValues = z.infer<typeof categorySchema>

// ============================================================
// Business Settings Validation (Admin)
// ============================================================

export const businessSettingsSchema = z.object({
  shop_name: z.string().min(2).max(200),
  tagline: z.string().max(300).optional().nullable(),
  mobile: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number')
    .optional()
    .nullable()
    .or(z.literal('')),
  whatsapp: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number')
    .optional()
    .nullable()
    .or(z.literal('')),
  email: z.string().email('Please enter a valid email').optional().nullable().or(z.literal('')),
  address: z.string().max(500).optional().nullable(),
  google_maps_url: z.string().url('Please enter a valid URL').optional().nullable().or(z.literal('')),
  instagram_url: z.string().url('Please enter a valid URL').optional().nullable().or(z.literal('')),
  facebook_url: z.string().url('Please enter a valid URL').optional().nullable().or(z.literal('')),
  shop_status: z.enum(['open', 'closed', 'temporarily_closed']),
  closure_message: z.string().max(500).optional().nullable(),
  delivery_enabled: z.boolean(),
  delivery_fee: z.number().min(0),
  min_order_amount: z.number().min(0),
})

export type BusinessSettingsFormValues = z.infer<typeof businessSettingsSchema>

// ============================================================
// Admin Login Validation
// ============================================================

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export type LoginFormValues = z.infer<typeof loginSchema>

// ============================================================
// Business Hours Validation (Admin)
// ============================================================

export const businessHoursSchema = z.object({
  hours: z.array(
    z.object({
      day_of_week: z.number().int().min(0).max(6),
      is_open: z.boolean(),
      open_time: z.string().optional().nullable(),
      close_time: z.string().optional().nullable(),
    })
  ),
})

export type BusinessHoursFormValues = z.infer<typeof businessHoursSchema>
