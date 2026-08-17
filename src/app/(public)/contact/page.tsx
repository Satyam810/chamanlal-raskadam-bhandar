import { Metadata } from 'next'
import { getBusinessSettings, getBusinessHours } from '@/lib/supabase/queries'
import ContactClient from './ContactClient'

export const metadata: Metadata = {
  title: 'Contact Us — Visit Our Shop in Dalsingsarai | Chamanlal Raskadam Bhandar',
  description:
    'Find our location on Dalsingsarai-Samastipur Road in Bihar, view our daily opening hours, and contact Chamanlal Raskadam Bhandar for orders, celebrations, and inquiries.',
}

export default async function ContactPage() {
  const [businessSettings, businessHours] = await Promise.all([
    getBusinessSettings(),
    getBusinessHours(),
  ])

  return (
    <main className="page-enter bg-cream-50/50" id="main-content">
      <ContactClient
        businessSettings={businessSettings}
        businessHours={businessHours}
      />
    </main>
  )
}
