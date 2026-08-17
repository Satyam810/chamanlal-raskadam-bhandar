import { NextRequest, NextResponse } from 'next/server'
import { getProducts } from '@/lib/supabase/queries'

/**
 * GET /api/products
 * Public endpoint to fetch products from Supabase.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const categorySlug = searchParams.get('category') ?? undefined
  const search = searchParams.get('search') ?? undefined
  const featured = searchParams.get('featured') === 'true'

  const products = await getProducts({
    categorySlug,
    search,
    featuredOnly: featured,
    availableOnly: true,
  })

  return NextResponse.json({ data: products, error: null })
}
