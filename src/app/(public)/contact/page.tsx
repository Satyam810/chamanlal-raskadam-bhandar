import { Metadata } from 'next'
import { getBusinessSettings, getBusinessHours } from '@/lib/supabase/queries'
import ContactClient from './ContactClient'
import JsonLd from '@/components/seo/JsonLd'

export const metadata: Metadata = {
  title: 'Contact, Store Location & Hours | Chamanlal Raskadam Bhandar Dalsingsarai',
  description:
    'Find Chamanlal Raskadam Bhandar (Chamanlal Sah) on Dalsingsarai-Samastipur Road, Dalsingsarai, Bihar 848114. Daily hours: 8:00 AM – 9:00 PM. Call or WhatsApp for bulk mithai and sweet box orders.',
  keywords: [
    'Chamanlal Raskadam address',
    'sweet shop location Dalsingsarai',
    'Chamanlal Sah contact number',
    'sweet shop near Dalsingsarai station',
    'Samastipur sweet shop phone',
    'opening hours Chamanlal Raskadam',
  ],
  alternates: {
    canonical: 'https://chamanlal-raskadam-bhandar.vercel.app/contact',
  },
  openGraph: {
    title: 'Store Location & Contact — Chamanlal Raskadam Bhandar',
    description:
      'Visit our shop on Dalsingsarai-Samastipur Road or contact us for fresh Raskadam orders.',
    type: 'website',
    url: 'https://chamanlal-raskadam-bhandar.vercel.app/contact',
  },
}

export default async function ContactPage() {
  const [businessSettings, businessHours] = await Promise.all([
    getBusinessSettings(),
    getBusinessHours(),
  ])

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Chamanlal Raskadam Bhandar',
    url: 'https://chamanlal-raskadam-bhandar.vercel.app/contact',
    mainEntity: {
      '@type': 'SweetShop',
      name: 'Chamanlal Raskadam Bhandar',
      telephone: businessSettings?.mobile || '+919431426645',
      address: {
        '@type': 'PostalAddress',
        streetAddress: businessSettings?.address || 'Dalsingsarai-Samastipur Road',
        addressLocality: 'Dalsingsarai',
        addressRegion: 'Bihar',
        postalCode: '848114',
        addressCountry: 'IN',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 25.6667,
        longitude: 85.8333,
      },
      hasMap:
        businessSettings?.google_maps_url ||
        'https://maps.google.com/?q=Chamanlal+Raskadam+Bhandar+Dalsingsarai+Bihar',
    },
  }

  return (
    <main className="page-enter bg-cream-50/50" id="main-content">
      <JsonLd data={contactSchema} />
      <ContactClient
        businessSettings={businessSettings}
        businessHours={businessHours}
      />
    </main>
  )
}
