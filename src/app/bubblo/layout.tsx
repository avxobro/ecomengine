import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Script from 'next/script';

interface BubbloLayoutProps {
  children: React.ReactNode;
}

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name, description FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (result.rows.length === 0) {
    return {
      title: 'Store Not Found',
    };
  }

  const store = result.rows[0];

  // Enhanced metadata for Bubblo
  return {
    title: 'Bubblo - Prebiotic Soda | Zero Sugar, 100% Delicious',
    description: 'Refreshment That Actually Does Good. Discover Bubblo prebiotic soda with zero sugar, real fruit flavours, and gut-healthy prebiotics. Vegan friendly & 100% recyclable.',
    keywords: 'prebiotic soda, zero sugar drinks, gut health, vegan drinks, healthy soda, bubblo, functional beverages, prebiotic drinks',
    authors: [{ name: 'Bubblo' }],
    creator: 'Bubblo',
    publisher: 'Bubblo',
    metadataBase: new URL('https://www.drinkbubblo.com'),
    alternates: {
      canonical: '/bubblo',
    },
    openGraph: {
      title: 'Bubblo - Prebiotic Soda',
      description: 'Refreshment That Actually Does Good. Zero sugar prebiotic soda with real fruit flavours.',
      url: 'https://www.drinkbubblo.com/bubblo',
      siteName: 'Bubblo',
      images: [
        {
          url: '/images/hero/bubblo-drinks-on-shelf.jpeg',
          width: 1200,
          height: 630,
          alt: 'Bubblo Prebiotic Soda Drinks',
        },
      ],
      locale: 'en_GB',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Bubblo - Prebiotic Soda',
      description: 'Refreshment That Actually Does Good. Zero sugar prebiotic soda.',
      images: ['/images/hero/bubblo-drinks-on-shelf.jpeg'],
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
    appleWebApp: {
      capable: true,
      statusBarStyle: 'default',
      title: 'Bubblo',
    },
    formatDetection: {
      telephone: false,
    },
  };
}

export function generateViewport() {
  return {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
    themeColor: [
      { media: '(prefers-color-scheme: light)', color: '#FFEE3E' },
      { media: '(prefers-color-scheme: dark)', color: '#0F140A' },
    ],
  };
}

export default async function BubbloLayout({ children }: BubbloLayoutProps) {
  // Get hostname to determine if we're on a custom domain
  // Railway uses x-forwarded-host for custom domains
  const headersList = await headers();
  const forwardedHost = headersList.get('x-forwarded-host');
  const host = forwardedHost || headersList.get('host') || '';
  const hostname = host.split(':')[0].toLowerCase();

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  // Get the base path for links (empty string on custom domains, "/bubblo" on localhost)
  const basePath = getStoreBasePath(store.slug, hostname);

  // Fetch categories for this store
  const categoriesResult = await pool.query(
    'SELECT id, name, slug FROM categories WHERE store_id = $1 AND parent_id IS NULL ORDER BY name',
    [store.id]
  );

  const categories = categoriesResult.rows;

  // Fetch brands that have products in this store
  const brandsResult = await pool.query(`
    SELECT DISTINCT b.id, b.name, b.slug
    FROM brands b
    INNER JOIN products p ON b.id = p.brand_id
    WHERE p.store_id = $1
    ORDER BY b.name
  `, [store.id]);

  const brands = brandsResult.rows;

  // Import Bubblo-specific components
  const Header = (await import('@/components/storefront/bubblo/Header')).default;
  const Footer = (await import('@/components/storefront/bubblo/Footer')).default;
  const WhatsAppButton = (await import('@/components/storefront/bubblo/WhatsAppButton')).default;
  const CookieBanner = (await import('@/components/storefront/bubblo/CookieBanner')).default;

  // Import shared providers and components
  const { CartProvider } = await import('@/lib/cart-context');
  const { WishlistProvider } = await import('@/lib/wishlist-context');
  const CartModal = (await import('@/components/storefront/default/CartModal')).default;
  const { Toaster } = await import('sonner');

  return (
    <>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Knewave&family=Nunito:ital,wght@0,200..1000;1,200..1000&display=swap" rel="stylesheet" />
      </head>
      <WishlistProvider>
        <CartProvider storeSlug="bubblo">
          <div className="min-h-screen flex flex-col font-[family-name:Nunito]">
            <Header
              store={store}
              categories={categories}
              brands={brands}
              basePath={basePath}
            />
            <main className="flex-1">
              {children}
            </main>
            <Footer store={store} basePath={basePath} />
            <CartModal storeSlug="bubblo" basePath={basePath} />
            <Toaster position="top-center" richColors />
            <WhatsAppButton />
            <CookieBanner basePath={basePath} />
            <Script src="https://www.googletagmanager.com/gtag/js?id=G-4HDPRX9H05" strategy="afterInteractive" />
            <Script id="gtag-init" strategy="afterInteractive">
              {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-4HDPRX9H05');
            `}
            </Script>
          </div>
        </CartProvider>
      </WishlistProvider>
    </>
  );
}
