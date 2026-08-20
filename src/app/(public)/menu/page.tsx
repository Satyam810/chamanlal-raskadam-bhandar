import type { Metadata } from 'next'
import { getProducts, getCategories, getBusinessSettings } from '@/lib/supabase/queries'
import MenuClient from '@/components/public/MenuClient'
import { JsonLd, generateBreadcrumbSchema } from '@/components/seo/JsonLd'

export const metadata: Metadata = {
  title: 'Sweets & Mithai Menu | Chamanlal Raskadam Bhandar Dalsingsarai',
  description:
    'Explore our handcrafted menu of fresh daily Indian sweets in Dalsingsarai. Signature Raskadam, pure ghee ladoos, khoya barfi, and seasonal festive specials.',
  alternates: {
    canonical: 'https://chamanlal-raskadam-bhandar.vercel.app/menu',
  },
  openGraph: {
    title: 'Sweets & Mithai Menu | Chamanlal Raskadam Bhandar',
    description:
      'Explore handcrafted traditional Indian sweets made fresh every morning in Dalsingsarai, Bihar.',
    url: 'https://chamanlal-raskadam-bhandar.vercel.app/menu',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sweets & Mithai Menu | Chamanlal Raskadam Bhandar',
    description:
      'Fresh daily traditional sweets & signature Raskadam in Dalsingsarai, Bihar.',
  },
}

export default async function MenuPage() {
  const [products, categories, settings] = await Promise.all([
    getProducts({ availableOnly: true }),
    getCategories(),
    getBusinessSettings(),
  ])

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/menu' },
  ])

  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      <MenuClient
        initialProducts={products}
        categories={categories}
        settings={settings}
      />
    </>
  )
}
