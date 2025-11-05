import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Brand, Store, Product } from '@/lib/types';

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
    'SELECT * FROM products WHERE store_id = $1 AND brand_id = $2 ORDER BY created_at DESC',
    [store.id, brand.id]
  );

  const products: Product[] = productsResult.rows;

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

        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No products found for this brand in this store</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/${storeid}/${product.slug}`}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
              >
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                    {product.description}
                  </p>
                  <p className="text-xl font-bold text-gray-900">
                    £{parseFloat(product.price.toString()).toFixed(2)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

