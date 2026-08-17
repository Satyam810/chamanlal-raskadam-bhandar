import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/lib/supabase/queries'
import ProductDetailClient from '@/components/public/ProductDetailClient'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) {
    return {
      title: 'Sweet Not Found | Chamanlal Raskadam Bhandar',
    }
  }

  return {
    title: `${product.name} | Chamanlal Raskadam Bhandar`,
    description:
      product.description ||
      `Taste our fresh, authentic ${product.name} made daily in Dalsingsarai.`,
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) {
    notFound()
  }

  return <ProductDetailClient product={product} />
}
