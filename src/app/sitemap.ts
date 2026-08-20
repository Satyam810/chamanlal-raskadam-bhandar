import type { MetadataRoute } from 'next'
import { getProducts, getCategories } from '@/lib/supabase/queries'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://chamanlal-raskadam-bhandar.vercel.app'
  const now = new Date()

  // Fetch all available products and categories dynamically
  const [products, categories] = await Promise.all([
    getProducts({ availableOnly: true }),
    getCategories(),
  ])

  // Core static landing pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/menu`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
  ]

  // Dynamic category routes
  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${baseUrl}/menu?category=${encodeURIComponent(cat.slug)}`,
    lastModified: cat.updated_at ? new Date(cat.updated_at) : now,
    changeFrequency: 'daily',
    priority: cat.slug === 'raskadam' ? 0.9 : 0.8,
  }))

  // Dynamic product detail routes
  const productRoutes: MetadataRoute.Sitemap = products.map((prod) => ({
    url: `${baseUrl}/product/${encodeURIComponent(prod.slug)}`,
    lastModified: prod.updated_at ? new Date(prod.updated_at) : now,
    changeFrequency: 'daily',
    priority: prod.slug.includes('raskadam') ? 0.9 : 0.8,
  }))

  return [...staticRoutes, ...categoryRoutes, ...productRoutes]
}
