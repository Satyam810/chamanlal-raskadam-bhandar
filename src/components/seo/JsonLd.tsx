import React from 'react'
import type { Product, BusinessSettings, BusinessHour } from '@/types'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://chamanlal-raskadam-bhandar.vercel.app'

/**
 * Reusable JSON-LD script component
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Array<Record<string, unknown>> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

/**
 * Generates verified LocalBusiness / Bakery / SweetShop schema
 */
export function generateLocalBusinessSchema(
  settings?: BusinessSettings | null,
  hours?: BusinessHour[] | null
) {
  const phone = settings?.mobile || '7947135880'
  const mapsUrl = settings?.google_maps_url || 'https://share.google/7WP6dyHjFCh6PRlzj'
  const shopName = settings?.shop_name || 'Chamanlal Raskadam Bhandar'

  // Format verified opening hours (10:00 AM to 8:00 PM daily)
  const openingHoursSpecification = (hours && hours.length > 0)
    ? hours.filter(h => h.is_open).map(h => {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        return {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: dayNames[h.day_of_week],
          opens: h.open_time || '10:00',
          closes: h.close_time || '20:00',
        }
      })
    : [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday',
          ],
          opens: '10:00',
          closes: '20:00',
        },
      ]

  return {
    '@context': 'https://schema.org',
    '@type': ['Bakery', 'FoodEstablishment', 'Store'],
    '@id': `${SITE_URL}/#store`,
    name: shopName,
    alternateName: 'Chamanlal Sah Raskadam Shop',
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    image: `${SITE_URL}/images/sweets/raskadam.jpg`,
    description:
      'Legendary sweet shop in Dalsingsarai, Bihar. Renowned for authentic fresh-daily Raskadam and traditional sweets crafted with time-honoured recipes.',
    telephone: `+91${phone.replace(/\D/g, '').slice(-10)}`,
    hasMap: mapsUrl,
    priceRange: '₹₹',
    servesCuisine: [
      'Indian Sweets',
      'Mithai',
      'Raskadam',
      'Traditional Bihari Sweets',
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Dalsingsarai - Samastipur Rd, 32 No. Ghumti',
      addressLocality: 'Dalsingsarai',
      addressRegion: 'Bihar',
      postalCode: '848114',
      addressCountry: 'IN',
    },
    openingHoursSpecification,
  }
}

/**
 * Generates WebSite schema
 */
export function generateWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: 'Chamanlal Raskadam Bhandar',
    inLanguage: 'en-IN',
  }
}

/**
 * Generates Organization schema
 */
export function generateOrganizationSchema(settings?: BusinessSettings | null) {
  const phone = settings?.mobile || '7947135880'
  const shopName = settings?.shop_name || 'Chamanlal Raskadam Bhandar'

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: shopName,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    founder: {
      '@type': 'Person',
      name: 'Chamanlal Sah',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: `+91${phone.replace(/\D/g, '').slice(-10)}`,
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['Hindi', 'English'],
    },
  }
}

/**
 * Generates Product schema for real product detail pages
 */
export function generateProductSchema(product: Product) {
  const primaryImage = product.primary_image || product.images?.[0]
  const imageUrl = primaryImage?.url
    ? primaryImage.url.startsWith('http')
      ? primaryImage.url
      : `${SITE_URL}${primaryImage.url}`
    : `${SITE_URL}/images/sweets/raskadam.jpg`

  const productUrl = `${SITE_URL}/product/${encodeURIComponent(product.slug)}`

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || `Fresh and authentic ${product.name} from Chamanlal Raskadam Bhandar in Dalsingsarai.`,
    image: [imageUrl],
    url: productUrl,
    brand: {
      '@type': 'Brand',
      name: 'Chamanlal Raskadam Bhandar',
    },
    category: product.category?.name || 'Traditional Indian Sweets',
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'INR',
      price: product.price !== null ? product.price.toString() : '0',
      priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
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
}

/**
 * Generates BreadcrumbList schema
 */
export function generateBreadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith('http') ? item.path : `${SITE_URL}${item.path}`,
    })),
  }
}
