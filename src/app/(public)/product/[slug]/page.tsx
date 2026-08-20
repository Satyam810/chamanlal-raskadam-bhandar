import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/lib/supabase/queries'
import ProductDetailClient from '@/components/public/ProductDetailClient'
import {
  JsonLd,
  generateProductSchema,
  generateBreadcrumbSchema,
} from '@/components/seo/JsonLd'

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

  const primaryImage = product.primary_image || product.images?.[0]
  const imageUrl = primaryImage?.url || '/images/sweets/raskadam.jpg'
  const title = `${product.name} | Chamanlal Raskadam Bhandar Dalsingsarai`
  const description =
    product.description ||
    `Order fresh, authentic ${product.name} handcrafted daily at Chamanlal Raskadam Bhandar in Dalsingsarai, Bihar.`

  return {
    title,
    description,
    alternates: {
      canonical: `https://chamanlal-raskadam-bhandar.vercel.app/product/${encodeURIComponent(product.slug)}`,
    },
    openGraph: {
      title,
      description,
      url: `https://chamanlal-raskadam-bhandar.vercel.app/product/${encodeURIComponent(product.slug)}`,
      type: 'website',
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 600,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) {
    notFound()
  }

  const productSchema = generateProductSchema(product)
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/menu' },
    { name: product.name, path: `/product/${encodeURIComponent(product.slug)}` },
  ])

  return (
    <>
      {/* Schema.org Structured Data */}
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />
      <ProductDetailClient product={product} />
    </>
  )
}
