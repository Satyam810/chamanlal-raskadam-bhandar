import type { Metadata } from 'next'
import { getProducts, getCategories, getBusinessSettings } from '@/lib/supabase/queries'
import MenuClient from '@/components/public/MenuClient'
import JsonLd from '@/components/seo/JsonLd'

export const metadata: Metadata = {
  title: 'Menu & Online Mithai Order | Chamanlal Raskadam Bhandar Dalsingsarai',
  description:
    'Explore the complete menu of fresh authentic sweets from Chamanlal Raskadam Bhandar in Dalsingsarai, Samastipur, Bihar. Order signature Raskadam, Gulab Jamun, Motichoor Ladoo, Khoya Barfi and traditional mithai online.',
  keywords: [
    'Chamanlal Raskadam menu',
    'buy Raskadam online',
    'sweet shop menu Dalsingsarai',
    'order sweets online Samastipur',
    'fresh mithai Bihar',
    'Gulab Jamun Dalsingsarai',
    'Ladoo Samastipur',
  ],
  alternates: {
    canonical: 'https://chamanlal-raskadam-bhandar.vercel.app/menu',
  },
  openGraph: {
    title: 'Sweets Menu & Online Ordering — Chamanlal Raskadam Bhandar',
    description:
      'Fresh daily traditional sweets in Dalsingsarai, Bihar. Order our famous Raskadam, Ladoo, Barfi, and more.',
    type: 'website',
    url: 'https://chamanlal-raskadam-bhandar.vercel.app/menu',
  },
}

export default async function MenuPage() {
  const [products, categories, settings] = await Promise.all([
    getProducts({ availableOnly: true }),
    getCategories(),
    getBusinessSettings(),
  ])

  const menuSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Chamanlal Raskadam Bhandar Sweets Menu',
    description: 'Fresh handcrafted Indian sweets menu in Dalsingsarai, Bihar',
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: `https://chamanlal-raskadam-bhandar.vercel.app/product/${product.slug}`,
      item: {
        '@type': 'Product',
        name: product.name,
        description: product.description || `Fresh ${product.name} crafted daily by Chamanlal Raskadam Bhandar`,
        image: product.images?.[0]?.url || 'https://chamanlal-raskadam-bhandar.vercel.app/images/sweets/raskadam.jpg',
        offers: {
          '@type': 'Offer',
          price: product.price || '0',
          priceCurrency: 'INR',
          availability: product.is_available
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      },
    })),
  }

  return (
    <>
      <JsonLd data={menuSchema} />
      <MenuClient
        initialProducts={products}
        categories={categories}
        settings={settings}
      />
    </>
  )
}
