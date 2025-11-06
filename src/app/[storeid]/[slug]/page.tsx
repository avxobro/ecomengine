import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Product, Store } from '@/lib/types';
import AddToCartButton from '@/components/storefront/AddToCartButton';

interface ProductPageProps {
  params: Promise<{
    storeid: string;
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { storeid, slug } = await params;
  
  const productResult = await pool.query(
    `SELECT p.*, s.name as store_name 
     FROM products p 
     JOIN stores s ON p.store_id = s.id 
     WHERE s.slug = $1 AND p.slug = $2`,
    [storeid, slug]
  );

  if (productResult.rows.length === 0) {
    return {
      title: 'Product Not Found',
    };
  }

  const product = productResult.rows[0];

  return {
    title: `${product.name} | ${product.store_name}`,
    description: product.description || `Buy ${product.name} from ${product.store_name}`,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { storeid, slug } = await params;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  const productResult = await pool.query(
    `SELECT p.*, b.name as brand_name, c.name as category_name
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.store_id = $1 AND p.slug = $2`,
    [store.id, slug]
  );

  if (productResult.rows.length === 0) {
    notFound();
  }

  const product: Product & { brand_name?: string; category_name?: string } = productResult.rows[0];

  const imagesResult = await pool.query(
    'SELECT * FROM product_images WHERE product_id = $1 ORDER BY display_order',
    [product.id]
  );

  const inventoryResult = await pool.query(
    'SELECT quantity, reserved FROM inventory WHERE product_id = $1',
    [product.id]
  );

  const availableQuantity = inventoryResult.rows[0]
    ? inventoryResult.rows[0].quantity - inventoryResult.rows[0].reserved
    : 0;

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-4">
          <Link href={`/${storeid}`} className="text-blue-600 hover:underline">
            ← Back to Shop
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            {imagesResult.rows.length > 0 ? (
              <img
                src={imagesResult.rows[0].url}
                alt={imagesResult.rows[0].alt_text || product.name}
                className="w-full rounded-lg shadow-lg"
              />
            ) : (
              <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">No image available</p>
              </div>
            )}
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            {product.brand_name && (
              <p className="text-gray-600 mb-4">by {product.brand_name}</p>
            )}
            
            <p className="text-4xl font-bold text-gray-800 mb-4">
              £{parseFloat(product.price.toString()).toFixed(2)}
            </p>

            {product.category_name && (
              <p className="text-sm text-gray-600 mb-4">
                Category: {product.category_name}
              </p>
            )}

            <div className="mb-6">
              {product.description ? (
                <div 
                  className="prose prose-sm max-w-none text-gray-700"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              ) : (
                <p className="text-gray-700">No description available</p>
              )}
            </div>

            <div className="mb-6">
              <p className="text-sm font-medium">
                {availableQuantity > 0 ? (
                  <span className="text-green-600">✓ In Stock</span>
                ) : (
                  <span className="text-red-600">✗ Out of Stock</span>
                )}
              </p>
            </div>

            <AddToCartButton
              product={{
                id: product.id,
                name: product.name,
                slug: product.slug,
                price: parseFloat(product.price.toString()),
                image_url: imagesResult.rows[0]?.url,
                brand_name: product.brand_name,
              }}
              availableQuantity={availableQuantity}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

