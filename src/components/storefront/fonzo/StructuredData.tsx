export default function StructuredData() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Fonzo',
    url: 'https://www.drinkfonzo.com/fonzo',
    logo: 'https://www.drinkfonzo.com/images/hero/fonzo-drinks-on-shelf.jpeg',
    description: 'Fonzo - Sugar-free soft drinks with natural flavours. Better fizz, zero sugar.',
    sameAs: [
      'https://www.instagram.com/drinkfonzo',
      'https://www.facebook.com/drinkfonzo',
      'https://twitter.com/drinkfonzo',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+44-1234-567890',
      contactType: 'customer service',
      availableLanguage: 'en',
    },
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Fonzo',
    url: 'https://www.drinkfonzo.com/fonzo',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://www.drinkfonzo.com/fonzo?search={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: 'Fonzo',
    image: 'https://www.drinkfonzo.com/images/hero/fonzo-drinks-on-shelf.jpeg',
    '@id': 'https://www.drinkfonzo.com/fonzo',
    url: 'https://www.drinkfonzo.com/fonzo',
    telephone: '+44-1234-567890',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'GB',
    },
    geo: {
      '@type': 'GeoCoordinates',
      addressCountry: 'GB',
    },
    openingHoursSpecification: {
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
      opens: '00:00',
      closes: '23:59',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
    </>
  );
}
