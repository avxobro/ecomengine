export default function StructuredData() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Bubblo',
    url: 'https://www.drinkbubblo.com/bubblo',
    logo: 'https://www.drinkbubblo.com/images/hero/bubblo-drinks-on-shelf.jpeg',
    description: 'Finally, a Soda That Loves You Back. Natural Sugar prebiotic soda with real fruit flavours.',
    sameAs: [
      'https://www.instagram.com/drinkbubblo',
      'https://www.facebook.com/drinkbubblo',
      'https://twitter.com/drinkbubblo',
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
    name: 'Bubblo',
    url: 'https://www.drinkbubblo.com/bubblo',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://www.drinkbubblo.com/bubblo?search={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: 'Bubblo',
    image: 'https://www.drinkbubblo.com/images/hero/bubblo-drinks-on-shelf.jpeg',
    '@id': 'https://www.drinkbubblo.com/bubblo',
    url: 'https://www.drinkbubblo.com/bubblo',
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








