import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import pool from '@/lib/db';

// Force dynamic rendering - don't cache this page
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const forwardedHost = headersList.get('x-forwarded-host');
  const host = forwardedHost || headersList.get('host') || '';

  // Bubblo SEO metadata
  if (host.includes('drinkbubblo.com')) {
    return {
      title: 'Bubblo - Prebiotic Soda | Natural Sugar, 100% Delicious',
      description: 'Refreshment That Actually Does Good. Discover Bubblo prebiotic soda with Natural Sugar, real fruit flavours, and gut-healthy prebiotics. Vegan friendly & 100% recyclable.',
      keywords: 'prebiotic soda, Natural Sugar drinks, gut health, vegan drinks, healthy soda, bubblo, functional beverages, prebiotic drinks UK',
      authors: [{ name: 'Bubblo' }],
      creator: 'Bubblo',
      publisher: 'Bubblo',
      metadataBase: new URL('https://www.drinkbubblo.com'),
      alternates: {
        canonical: '/',
      },
      openGraph: {
        title: 'Bubblo - Prebiotic Soda | Refreshment That Actually Does Good',
        description: 'Natural Sugar prebiotic soda with real fruit flavours. Vegan friendly, gut-healthy, and 100% recyclable. Try Bubblo today!',
        url: 'https://www.drinkbubblo.com',
        siteName: 'Bubblo',
        images: [
          {
            url: 'https://www.drinkbubblo.com/images/hero/bubblo-drinks-on-shelf.jpeg',
            width: 1200,
            height: 630,
            alt: 'Bubblo Prebiotic Soda - Refreshing drinks on a shelf',
          },
        ],
        locale: 'en_GB',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Bubblo - Prebiotic Soda | Natural Sugar, 100% Delicious',
        description: 'Refreshment That Actually Does Good. Natural Sugar prebiotic soda with real fruit flavours.',
        images: ['https://www.drinkbubblo.com/images/hero/bubblo-drinks-on-shelf.jpeg'],
      },
      icons: {
        icon: [
          { url: '/images/favicons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
          { url: '/images/favicons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        ],
        shortcut: '/images/favicons/favicon.ico',
        apple: '/images/favicons/apple-touch-icon.png',
      },
      manifest: '/images/favicons/site.webmanifest',
    };
  }

  // Fonzo SEO metadata (for future)
  if (host.includes('drinkfonzo.com')) {
    return {
      title: 'Fonzo - Fairway Distribution Ltd',
      description: 'Fonzo is Fairway Distribution Ltd.',
    };
  }

  // Default metadata (Fairway Brands)
  return {
    title: 'Fairway Brands - Distributors to Independent Stores',
    description: 'Distributors to Independent Stores across the North West/North East & Yorkshire. Connecting premium brands with local retailers.',
  };
}

export default async function Home() {
  const headersList = await headers();
  const forwardedHost = headersList.get('x-forwarded-host');
  const host = forwardedHost || headersList.get('host') || '';

  // Middleware handles routing for drinkbubblo.com -> /bubblo and drinkfonzo.com -> /fonzo
  // This page serves as the catch-all for:
  // 1. fairwaybrands.co.uk
  // 2. localhost:3000 (root)
  // 3. Any other unmapped domains

  // Fairway Brands (and default)
  const FairwayHeader = (await import('@/components/fairway/Header')).default;
  const FairwayHero = (await import('@/components/fairway/Hero')).default;
  const FairwayContactForm = (await import('@/components/fairway/ContactForm')).default;
  const FairwayFooter = (await import('@/components/fairway/Footer')).default;

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900 bg-white">
      <FairwayHeader />
      <main className="flex-grow">
        <FairwayHero />
        <FairwayContactForm />
      </main>
      <FairwayFooter />
    </div>
  );
}
