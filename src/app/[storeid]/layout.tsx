import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { lazy, Suspense } from 'react';

interface StorefrontLayoutProps {
  children: React.ReactNode;
  params: Promise<{ storeid: string }>;
}

export async function generateMetadata({ params }: StorefrontLayoutProps) {
  const { storeid } = await params;
  
  const result = await pool.query(
    'SELECT name, description FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (result.rows.length === 0) {
    return {
      title: 'Store Not Found',
    };
  }

  const store = result.rows[0];

  return {
    title: store.name,
    description: store.description || `Shop at ${store.name}`,
  };
}

export default async function StorefrontLayout({ children, params }: StorefrontLayoutProps) {
  const { storeid } = await params;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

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

  // Dynamically import store-specific components
  // Try store-specific first, fall back to default
  let Header, Footer;
  
  try {
    Header = (await import(`@/components/storefront/${store.slug}/Header`)).default;
  } catch {
    // Fall back to default if store-specific header doesn't exist
    Header = (await import('@/components/storefront/default/Header')).default;
  }

  try {
    Footer = (await import(`@/components/storefront/${store.slug}/Footer`)).default;
  } catch {
    // Fall back to default if store-specific footer doesn't exist
    Footer = (await import('@/components/storefront/default/Footer')).default;
  }

  // Dynamically import providers and components
  const { CartProvider } = await import('@/lib/cart-context');
  const { WishlistProvider } = await import('@/lib/wishlist-context');
  const CartModal = (await import('@/components/storefront/CartModal')).default;
  const { Toaster } = await import('sonner');

  // Import WhatsApp button for Bubblo store
  let WhatsAppButton = null;
  if (store.slug === 'bubblo') {
    try {
      WhatsAppButton = (await import('@/components/storefront/bubblo/WhatsAppButton')).default;
    } catch {
      // If WhatsApp button doesn't exist, that's fine
    }
  }

  return (
    <WishlistProvider>
      <CartProvider storeSlug={store.slug}>
        <div className="min-h-screen flex flex-col">
          <Header 
            store={store} 
            categories={categories}
            brands={brands}
          />
          <main className="flex-1">
            {children}
          </main>
          <Footer store={store} />
          <CartModal storeSlug={store.slug} />
          <Toaster position="top-center" richColors />
          {WhatsAppButton && <WhatsAppButton />}
        </div>
      </CartProvider>
    </WishlistProvider>
  );
}

