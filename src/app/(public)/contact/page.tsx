import { Metadata } from 'next'
import { getBusinessSettings, getBusinessHours } from '@/lib/supabase/queries'
import ContactClient from './ContactClient'
import { JsonLd, generateBreadcrumbSchema } from '@/components/seo/JsonLd'

export const metadata: Metadata = {
  title: 'Contact & Shop Location | Chamanlal Raskadam Bhandar Dalsingsarai',
  description:
    'Visit Chamanlal Raskadam Bhandar at Dalsingsarai - Samastipur Rd, 32 No. Ghumti, Bihar 848114. Open daily 10:00 AM – 8:00 PM. Call or WhatsApp 7947135880 for fresh orders and celebration bulk inquiries.',
  alternates: {
    canonical: 'https://chamanlal-raskadam-bhandar.vercel.app/contact',
  },
  openGraph: {
    title: 'Contact & Location | Chamanlal Raskadam Bhandar',
    description:
      'Visit our sweet shop at Dalsingsarai - Samastipur Rd, 32 No. Ghumti, Bihar. Open 10:00 AM – 8:00 PM daily. Phone: 7947135880.',
    url: 'https://chamanlal-raskadam-bhandar.vercel.app/contact',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Chamanlal Raskadam Bhandar Dalsingsarai',
    description:
      'Find our shop location, hours (10 AM - 8 PM daily), and phone/WhatsApp ordering details.',
  },
}

export default async function ContactPage() {
  const [businessSettings, businessHours] = await Promise.all([
    getBusinessSettings(),
    getBusinessHours(),
  ])

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Contact', path: '/contact' },
  ])

  return (
    <main className="page-enter bg-cream-50/50" id="main-content">
      {/* Schema.org Structured Data */}
      <JsonLd data={breadcrumbSchema} />
      <ContactClient
        businessSettings={businessSettings}
        businessHours={businessHours}
      />
    </main>
  )
}
