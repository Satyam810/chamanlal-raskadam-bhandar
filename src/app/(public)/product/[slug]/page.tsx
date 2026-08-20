import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/lib/supabase/queries'
import ProductDetailClient from '@/components/public/ProductDetailClient'
import JsonLd from '@/components/seo/JsonLd'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) {
    return {
      title: 'Sweet Not Found',
    }
  }

  const title = `${product.name} — Fresh Indian Sweet in Dalsingsarai | Chamanlal Raskadam`
  const description =
    product.description ||
    `Order authentic fresh ${product.name} from Chamanlal Raskadam Bhandar in Dalsingsarai, Samastipur, Bihar. Traditional recipe crafted with premium ingredients.`
  const imageUrl = product.images?.[0]?.url || 'https://chamanlal-raskadam-bhandar.vercel.app/images/sweets/raskadam.jpg'
  const productUrl = `https://chamanlal-raskadam-bhandar.vercel.app/product/${slug}`

  return {
    title,
    description,
    keywords: [
      product.name,
      `${product.name} Dalsingsarai`,
      `${product.name} Bihar`,
      `buy ${product.name} online`,
      'Chamanlal Raskadam Bhandar',
      'Chamanlal Sah sweets',
      'famous sweets Dalsingsarai',
    ],
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      title,
      description,
      url: productUrl,
      type: 'website',
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 600,
          alt: `${product.name} — Chamanlal Raskadam Bhandar`,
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

  const productUrl = `https://chamanlal-raskadam-bhandar.vercel.app/product/${slug}`
  const imageUrl = product.images?.[0]?.url || 'https://chamanlal-raskadam-bhandar.vercel.app/images/sweets/raskadam.jpg'

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: [imageUrl],
    description: product.description || `Fresh ${product.name} made daily with authentic traditional ingredients by Chamanlal Raskadam Bhandar in Dalsingsarai, Bihar.`,
    sku: `CRB-${product.slug.toUpperCase()}`,
    brand: {
      '@type': 'Brand',
      name: 'Chamanlal Raskadam Bhandar',
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'INR',
      price: product.price || '0',
      priceValidUntil: '2027-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.is_available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'Chamanlal Raskadam Bhandar',
      },
    },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://chamanlal-raskadam-bhandar.vercel.app',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Sweets Menu',
        item: 'https://chamanlal-raskadam-bhandar.vercel.app/menu',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: productUrl,
      },
    ],
  }

  return (
    <>
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />
      <ProductDetailClient product={product} />
    </>
  )
}
