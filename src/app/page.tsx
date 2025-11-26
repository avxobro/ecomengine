import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import pool from '@/lib/db';

// Force dynamic rendering - don't cache this page
export const dynamic = 'force-dynamic';

export default async function Home() {
  const headersList = await headers();
  const host = headersList.get('host') || '';

  // If it's drinkbubblo.com, render the Bubblo store directly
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

    // Dynamically import and render BubbloHome
    const BubbloHome = (await import('./[storeid]/bubblo-home')).default;
    return <BubbloHome store={store} products={products} />;
  }

  // If it's drinkfonzo.com, render Fonzo store (for future)
  if (host.includes('drinkfonzo.com')) {
    // TODO: Implement Fonzo store
  }

  // Default "Coming Soon" page for unknown domains
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-4">Coming Soon</h1>
        <p className="text-xl text-gray-300">
          Multi-Storefront UK Ecommerce Platform
        </p>
      </div>
    </div>
  );
}
