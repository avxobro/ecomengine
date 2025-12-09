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
      title: 'Bubblo - Prebiotic Soda | Zero Sugar, 100% Delicious',
      description: 'Refreshment That Actually Does Good. Discover Bubblo prebiotic soda with zero sugar, real fruit flavours, and gut-healthy prebiotics. Vegan friendly & 100% recyclable.',
      keywords: 'prebiotic soda, zero sugar drinks, gut health, vegan drinks, healthy soda, bubblo, functional beverages, prebiotic drinks UK',
      authors: [{ name: 'Bubblo' }],
      creator: 'Bubblo',
      publisher: 'Bubblo',
      metadataBase: new URL('https://www.drinkbubblo.com'),
      alternates: {
        canonical: '/',
      },
      openGraph: {
        title: 'Bubblo - Prebiotic Soda | Refreshment That Actually Does Good',
        description: 'Zero sugar prebiotic soda with real fruit flavours. Vegan friendly, gut-healthy, and 100% recyclable. Try Bubblo today!',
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
        title: 'Bubblo - Prebiotic Soda | Zero Sugar, 100% Delicious',
        description: 'Refreshment That Actually Does Good. Zero sugar prebiotic soda with real fruit flavours.',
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

  // Default metadata
  return {
    title: 'Multi-Storefront Ecommerce Platform',
    description: 'Fairway Distribution Ltd - Multi-Storefront UK Ecommerce Platform',
  };
}

export default async function Home() {
  const headersList = await headers();
  const forwardedHost = headersList.get('x-forwarded-host');
  const host = forwardedHost || headersList.get('host') || '';

  // If it's drinkbubblo.com, render the Bubblo store with full layout
  if (host.includes('drinkbubblo.com')) {
    // Fetch store data
    const storeResult = await pool.query(
      'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
      ['bubblo']
    );

    if (storeResult.rows.length === 0) {
      notFound();
    }

    const store = storeResult.rows[0];

    // Fetch products
    const productsResult = await pool.query(`
      SELECT DISTINCT ON (p.id)
        p.*,
        b.name as brand_name,
        pi.url as image_url
      FROM products p
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN product_images pi ON p.id = pi.product_id
      WHERE p.store_id = $1
      ORDER BY p.id, pi.display_order, pi.created_at
    `, [store.id]);

    const products = productsResult.rows;

    // Fetch categories for header
    const categoriesResult = await pool.query(
      'SELECT id, name, slug FROM categories WHERE store_id = $1 AND parent_id IS NULL ORDER BY name',
      [store.id]
    );
    const categories = categoriesResult.rows;

    // Fetch brands for header
    const brandsResult = await pool.query(`
      SELECT DISTINCT b.id, b.name, b.slug
      FROM brands b
      INNER JOIN products p ON b.id = p.brand_id
      WHERE p.store_id = $1
      ORDER BY b.name
    `, [store.id]);
    const brands = brandsResult.rows;

    // Dynamically import components
    const BubbloHome = (await import('./bubblo/bubblo-home')).default;
    const Header = (await import('@/components/storefront/bubblo/Header')).default;
    const Footer = (await import('@/components/storefront/bubblo/Footer')).default;
    const { CartProvider } = await import('@/lib/cart-context');
    const { WishlistProvider } = await import('@/lib/wishlist-context');
    const CartModal = (await import('@/components/storefront/default/CartModal')).default;
    const { Toaster } = await import('sonner');
    const WhatsAppButton = (await import('@/components/storefront/bubblo/WhatsAppButton')).default;

    // On custom domain (drinkbubblo.com), use empty basePath for clean URLs
    const basePath = '';

    return (
      <WishlistProvider>
        <CartProvider storeSlug={store.slug}>
          <div className="min-h-screen flex flex-col">
            <Header store={store} categories={categories} brands={brands} basePath={basePath} />
            <main className="flex-1">
              <BubbloHome store={store} products={products} basePath={basePath} />
            </main>
            <Footer store={store} basePath={basePath} />
            <CartModal storeSlug={store.slug} basePath={basePath} />
            <Toaster position="top-center" richColors />
            <WhatsAppButton />
          </div>
        </CartProvider>
      </WishlistProvider>
    );
  }

  // If it's drinkfonzo.com, render Fonzo store (for future)
  if (host.includes('drinkfonzo.com')) {
    // TODO: Implement Fonzo store
  }

  // Default "Fairway Distribution Ltd" page for unknown domains
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-4">Fairway Distribution Ltd</h1>
        <p className="text-xl text-gray-300">
          Multi-Storefront UK Ecommerce Platform
        </p>
      </div>
    </div>
  );
}
