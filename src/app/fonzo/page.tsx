import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import FonzoHome from '@/components/storefront/fonzo/FonzoHome';

export default async function FonzoHomePage() {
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
  const basePath = getStoreBasePath('fonzo', hostname);

  // Fetch first category for dynamic links
  const categoriesResult = await pool.query(
    'SELECT slug FROM categories WHERE store_id = $1 AND parent_id IS NULL ORDER BY name LIMIT 1',
    [store.id]
  );
  const firstCategorySlug = categoriesResult.rows[0]?.slug || 'drinks';

  // Fetch products for this store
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

  return <FonzoHome store={store} products={products} basePath={basePath} firstCategorySlug={firstCategorySlug} />;
}
