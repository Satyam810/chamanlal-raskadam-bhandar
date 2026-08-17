import type { Metadata } from 'next'
import { getProducts, getCategories, getBusinessSettings } from '@/lib/supabase/queries'
import MenuClient from '@/components/public/MenuClient'

export const metadata: Metadata = {
  title: 'Our Sweets — Menu | Chamanlal Raskadam Bhandar',
  description:
    'Explore our complete selection of fresh, handcrafted Indian sweets in Dalsingsarai. Order our famous Raskadam, Ladoo, Barfi, and more.',
}

export default async function MenuPage() {
  const [products, categories, settings] = await Promise.all([
    getProducts({ availableOnly: true }),
    getCategories(),
    getBusinessSettings(),
  ])

  return (
    <MenuClient
      initialProducts={products}
      categories={categories}
      settings={settings}
    />
  )
}
