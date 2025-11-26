import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import ProductGrid from '@/components/storefront/ProductGrid';
import { getStoreBasePath } from '@/lib/store-utils';

interface StoreHomePageProps {
  params: Promise<{
    storeid: string;
  }>;
}

export default async function StoreHomePage({ params }: StoreHomePageProps) {
  const { storeid } = await params;

  // Get hostname for basePath
  const headersList = await headers();
  const forwardedHost = headersList.get('x-forwarded-host');
  const host = forwardedHost || headersList.get('host') || '';
  const hostname = host.split(':')[0].toLowerCase();

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];
  const basePath = getStoreBasePath(store.slug, hostname);

  // Fetch products for this store with first image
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

  // Check if this is Bubblo and use custom homepage
  if (store.slug === 'bubblo') {
    const BubbloHome = (await import('./bubblo-home')).default;
    return <BubbloHome store={store} products={products} basePath={basePath} />;
  }

  // Default homepage for other stores
  return (
    <div className="bg-gray-50">
      {/* Products Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Our Products</h2>
          <p className="text-gray-600">Browse our complete collection</p>
        </div>

        <ProductGrid products={products} storeSlug={store.slug} />
      </div>
    </div>
  );
}

