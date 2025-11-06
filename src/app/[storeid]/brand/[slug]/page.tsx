import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Brand, Store, Product } from '@/lib/types';
import ProductGrid from '@/components/storefront/ProductGrid';

interface BrandPageProps {
  params: Promise<{
    storeid: string;
    slug: string;
  }>;
}

export async function generateMetadata({ params }: BrandPageProps) {
  const { slug } = await params;
  
  const brandResult = await pool.query(
    'SELECT * FROM brands WHERE slug = $1',
    [slug]
  );

  if (brandResult.rows.length === 0) {
    return {
      title: 'Brand Not Found',
    };
  }

  const brand = brandResult.rows[0];

  return {
    title: `${brand.name} Products`,
    description: brand.description || `Shop ${brand.name} products`,
  };
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { storeid, slug } = await params;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  const brandResult = await pool.query(
    'SELECT * FROM brands WHERE slug = $1',
    [slug]
  );

  if (brandResult.rows.length === 0) {
    notFound();
  }

  const brand: Brand = brandResult.rows[0];

  const productsResult = await pool.query(
    `SELECT p.*, b.name as brand_name,
            (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as image_url
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     WHERE p.store_id = $1 AND p.brand_id = $2
     ORDER BY p.created_at DESC`,
    [store.id, brand.id]
  );

  const products = productsResult.rows;

  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href={`/${storeid}`} className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back to Shop
          </Link>
          <div className="flex items-center gap-4 mb-4">
            {brand.logo_url && (
              <img
                src={brand.logo_url}
                alt={brand.name}
                className="w-20 h-20 object-contain"
              />
            )}
            <div>
              <h1 className="text-4xl font-bold text-gray-900">{brand.name}</h1>
              {brand.description && (
                <p className="text-gray-600 mt-2">{brand.description}</p>
              )}
            </div>
          </div>
        </div>

        <ProductGrid products={products} storeSlug={store.slug} />
      </div>
    </div>
  );
}

