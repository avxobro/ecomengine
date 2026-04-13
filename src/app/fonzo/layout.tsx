import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Script from 'next/script';

interface FonzoLayoutProps {
  children: React.ReactNode;
}

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name, description FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  if (result.rows.length === 0) {
    return {
      title: 'Store Not Found',
    };
  }

  const store = result.rows[0];

  // Enhanced metadata for Fonzo
  return {
    title: 'Fonzo - Zero Sugar, Big Flavour | Sugar-Free Soft Drinks',
    description: 'Bold, sugar-free carbonated soft drinks made for everyday refreshment. Zero sugar, big flavour — perfect with food. Available in Blue Raspberry, Lemon & Lime, Orange, Mango and Cola.',
    keywords: 'sugar free soft drinks, zero sugar soda, carbonated drinks, fonzo, meal deal drinks, takeaway drinks, sugar free cola, sugar free lemonade',
    authors: [{ name: 'Fonzo' }],
    creator: 'Fonzo',
    publisher: 'Fonzo',
    metadataBase: new URL('https://www.drinkfonzo.com'),
    alternates: {
      canonical: '/',
    },
    openGraph: {
      title: 'Fonzo - Zero Sugar, Big Flavour',
      description: 'Bold, sugar-free carbonated soft drinks made for everyday refreshment. Zero sugar, big flavour — perfect with food.',
      url: 'https://www.drinkfonzo.com',
      siteName: 'Fonzo',
      images: [
        {
          url: '/images/hero/fonzo-hero.jpg',
          width: 1200,
          height: 630,
          alt: 'Fonzo Sugar-Free Soft Drinks',
        },
      ],
      locale: 'en_GB',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Fonzo - Zero Sugar, Big Flavour',
      description: 'Bold, sugar-free carbonated soft drinks made for everyday refreshment.',
      images: ['/images/hero/fonzo-hero.jpg'],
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
      title: 'Fonzo',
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
      { media: '(prefers-color-scheme: light)', color: '#0066CC' },
      { media: '(prefers-color-scheme: dark)', color: '#002244' },
    ],
  };
}

export default async function FonzoLayout({ children }: FonzoLayoutProps) {
  // Get hostname to determine if we're on a custom domain
  // Railway uses x-forwarded-host for custom domains
  const headersList = await headers();
  const forwardedHost = headersList.get('x-forwarded-host');
  const host = forwardedHost || headersList.get('host') || '';
  const hostname = host.split(':')[0].toLowerCase();

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  // Get the base path for links (empty string on custom domains, "/fonzo" on localhost)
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

  // Import Fonzo-specific components
  const Header = (await import('@/components/storefront/fonzo/Header')).default;
  const Footer = (await import('@/components/storefront/fonzo/Footer')).default;
  const WhatsAppButton = (await import('@/components/storefront/fonzo/WhatsAppButton')).default;
  const CookieBanner = (await import('@/components/storefront/fonzo/CookieBanner')).default;

  // Import shared providers and components
  const { CartProvider } = await import('@/lib/cart-context');
  const { WishlistProvider } = await import('@/lib/wishlist-context');
  const CartModal = (await import('@/components/storefront/default/CartModal')).default;
  const { Toaster } = await import('sonner');

  return (
    <WishlistProvider>
      <CartProvider storeSlug="fonzo">
        <div className="min-h-screen flex flex-col">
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
          <CartModal storeSlug="fonzo" basePath={basePath} />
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
  );
}