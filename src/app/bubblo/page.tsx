import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import BubbloHome from './bubblo-home';

export default async function BubbloHomePage() {
  // Get hostname for basePath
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
  const basePath = getStoreBasePath('bubblo', hostname);

  // Fetch first category for dynamic links
  const categoriesResult = await pool.query(
    'SELECT slug FROM categories WHERE store_id = $1 AND parent_id IS NULL ORDER BY name LIMIT 1',
    [store.id]
  );
  const firstCategorySlug = categoriesResult.rows[0]?.slug || 'drinks';

  // Fetch products for this store with first image
  // Fetch products for this store with all images
  const productsResult = await pool.query(`
    SELECT 
      p.*,
      b.name as brand_name,
      (
        SELECT url 
        FROM product_images pi 
        WHERE pi.product_id = p.id 
        ORDER BY pi.display_order ASC, pi.created_at ASC 
        LIMIT 1
      ) as image_url,
      ARRAY(
        SELECT url
        FROM product_images pi
        WHERE pi.product_id = p.id
        ORDER BY pi.display_order ASC, pi.created_at ASC
      ) as images
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    WHERE p.store_id = $1 AND (p.is_wholesale IS NULL OR p.is_wholesale = false)
    ORDER BY p.id
  `, [store.id]);

  const products = productsResult.rows;

  // Fetch active discount
  const discountResult = await pool.query(
    'SELECT id, code, type, value FROM discounts WHERE id = $1 AND store_id = $2 AND (expires_at IS NULL OR expires_at > NOW())',
    ['60726beb-4133-4a08-a78b-766c18283705', store.id]
  );

  const activeDiscount = discountResult.rows.length > 0 ? discountResult.rows[0] : null;

  return <BubbloHome store={store} products={products} basePath={basePath} firstCategorySlug={firstCategorySlug} activeDiscount={activeDiscount} />;
}

