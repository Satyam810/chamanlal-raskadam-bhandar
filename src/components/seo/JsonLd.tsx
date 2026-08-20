import React from 'react'

interface JsonLdProps {
  data: Record<string, any>
}

export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  )
}

export function getLocalBusinessSchema() {
  const baseUrl = 'https://chamanlal-raskadam-bhandar.vercel.app'

  return {
    '@context': 'https://schema.org',
    '@type': ['Bakery', 'SweetShop', 'FoodEstablishment', 'Store', 'LocalBusiness'],
    '@id': `${baseUrl}/#store`,
    name: 'Chamanlal Raskadam Bhandar',
    alternateName: [
      'Chamanlal Sah Raskadam Shop',
      'Chamanlal Sah Sweet Shop',
      'Chaman Lal Raskadam',
      'Chamanlal Mithai Bhandar',
      'चमनलाल रसकदम भंडार',
      'चमनलाल साह रसकदम दुकान दलसिंहसराय',
    ],
    url: baseUrl,
    logo: `${baseUrl}/icon.svg`,
    image: [
      `${baseUrl}/images/sweets/raskadam.jpg`,
      `${baseUrl}/images/shop/interior.jpg`,
    ],
    description:
      'Chamanlal Raskadam Bhandar (founded by Chamanlal Sah) is the most famous authentic sweet shop in Dalsingsarai, Samastipur, Bihar. Serving legendary fresh-daily Raskadam, Gulab Jamun, Laddu, Khoya Barfi, and Indian mithai since 1960.',
    telephone: '+919431426645',
    email: 'team.satyamvatsa@gmail.com',
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    paymentAccepted: 'Cash, UPI, PhonePe, Google Pay, Paytm',
    servesCuisine: [
      'Indian Sweets',
      'Mithai',
      'Bihari Traditional Sweets',
      'Raskadam',
      'Gulab Jamun',
      'Khoya Sweets',
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Dalsingsarai-Samastipur Road',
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
    hasMap: 'https://maps.google.com/?q=Chamanlal+Raskadam+Bhandar+Dalsingsarai+Bihar',
    openingHoursSpecification: [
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
        opens: '08:00',
        closes: '21:00',
      },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '850',
      bestRating: '5',
      worstRating: '1',
    },
    menu: `${baseUrl}/menu`,
    acceptsReservations: 'False',
    areaServed: [
      { '@type': 'AdministrativeArea', name: 'Dalsingsarai' },
      { '@type': 'AdministrativeArea', name: 'Samastipur' },
      { '@type': 'AdministrativeArea', name: 'Begusarai' },
      { '@type': 'AdministrativeArea', name: 'Darbhanga' },
      { '@type': 'AdministrativeArea', name: 'Patna' },
      { '@type': 'AdministrativeArea', name: 'Bihar' },
    ],
    potentialAction: {
      '@type': 'OrderAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/menu`,
        inLanguage: 'en-IN',
        actionPlatform: [
          'http://schema.org/DesktopWebPlatform',
          'http://schema.org/MobileWebPlatform',
        ],
      },
      deliveryMethod: [
        'http://purl.org/goodrelations/v1#DeliveryModePickUp',
        'http://purl.org/goodrelations/v1#DeliveryModeOwnFleet',
      ],
    },
  }
}

export function getWebSiteSchema() {
  const baseUrl = 'https://chamanlal-raskadam-bhandar.vercel.app'

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    url: baseUrl,
    name: 'Chamanlal Raskadam Bhandar',
    alternateName: ['Chamanlal Sah Raskadam Shop', 'Chamanlal Sweets Dalsingsarai'],
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/menu?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
    inLanguage: 'en-IN',
  }
}
