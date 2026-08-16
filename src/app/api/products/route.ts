import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/products
 * Public endpoint to fetch products.
 * Phase 1: Returns mock data.
 * Phase 2: Query Supabase with RLS.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const categorySlug = searchParams.get('category')
  const search = searchParams.get('search')
  const featured = searchParams.get('featured')

  // Phase 1: Return mock data
  // Phase 2: Replace with Supabase query
  const { mockProducts } = await import('@/lib/mock-data')

  let products = mockProducts.filter((p) => !p.is_archived && p.is_available)

  if (categorySlug && categorySlug !== 'all') {
    products = products.filter((p) => p.category?.slug === categorySlug)
  }

  if (search) {
    const q = search.toLowerCase()
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
    )
  }

  if (featured === 'true') {
    products = products.filter((p) => p.is_featured)
  }

  return NextResponse.json({ data: products, error: null })
}
