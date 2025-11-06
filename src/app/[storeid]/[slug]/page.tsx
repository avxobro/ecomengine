import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Product, Store } from '@/lib/types';
import AddToCartButton from '@/components/storefront/AddToCartButton';
import WishlistButton from '@/components/storefront/WishlistButton';
import { FaCcVisa, FaCcMastercard, FaCcApplePay, FaGooglePay, FaCcStripe } from 'react-icons/fa';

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

  // Fetch related products (same category or brand, excluding current product)
  const relatedProductsResult = await pool.query(
    `SELECT p.*, b.name as brand_name,
            (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as image_url
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     WHERE p.store_id = $1 
       AND p.id != $2
       AND (p.category_id = $3 OR p.brand_id = $4)
     ORDER BY 
       CASE WHEN p.category_id = $3 THEN 1 ELSE 2 END,
       p.created_at DESC
     LIMIT 3`,
    [store.id, product.id, product.category_id, product.brand_id]
  );

  const relatedProducts = relatedProductsResult.rows;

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
            
            <div className="mb-4">
              {product.compare_at_price && parseFloat(product.compare_at_price.toString()) > parseFloat(product.price.toString()) ? (
                <div className="flex items-center gap-3">
                  <p className="text-4xl font-bold text-red-600">
                    £{parseFloat(product.price.toString()).toFixed(2)}
                  </p>
                  <div>
                    <p className="text-xl text-gray-500 line-through">
                      £{parseFloat(product.compare_at_price.toString()).toFixed(2)}
                    </p>
                    <p className="text-sm text-green-600 font-semibold">
                      Save £{(parseFloat(product.compare_at_price.toString()) - parseFloat(product.price.toString())).toFixed(2)}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-4xl font-bold text-gray-800">
                  £{parseFloat(product.price.toString()).toFixed(2)}
                </p>
              )}
            </div>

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
            
            <div className="mt-4">
              <WishlistButton 
                productId={product.id}
                variant="default"
                className="w-full"
              />
            </div>

            {/* Payment Methods */}
            <div className="mt-6 flex justify-center">
              <div className="flex items-center gap-4">
                <FaCcVisa className="h-10 w-auto" />
                <FaCcMastercard className="h-10 w-auto" />
                <FaCcApplePay className="h-10 w-auto" />
                <FaGooglePay className="h-10 w-auto" />
                <FaCcStripe className="h-10 w-auto" />
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">You May Also Like</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProducts.map((relatedProduct: any) => (
                <Link
                  key={relatedProduct.id}
                  href={`/${store.slug}/${relatedProduct.slug}`}
                  className="group bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Product Image */}
                  <div className="aspect-square bg-gray-100 overflow-hidden relative">
                    {relatedProduct.image_url ? (
                      <img
                        src={relatedProduct.image_url}
                        alt={relatedProduct.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        No Image
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    {relatedProduct.brand_name && (
                      <p className="text-xs text-gray-500 mb-1">{relatedProduct.brand_name}</p>
                    )}
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {relatedProduct.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <div>
                        {relatedProduct.compare_at_price && parseFloat(relatedProduct.compare_at_price) > parseFloat(relatedProduct.price) ? (
                          <div className="flex items-center gap-2">
                            <p className="text-lg font-bold text-red-600">
                              £{parseFloat(relatedProduct.price).toFixed(2)}
                            </p>
                            <p className="text-xs text-gray-500 line-through">
                              £{parseFloat(relatedProduct.compare_at_price).toFixed(2)}
                            </p>
                          </div>
                        ) : (
                          <p className="text-lg font-bold text-gray-900">
                            £{parseFloat(relatedProduct.price).toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

