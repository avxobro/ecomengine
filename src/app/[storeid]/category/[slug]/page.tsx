import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Category, Store, Product } from '@/lib/types';
import ProductGrid from '@/components/storefront/ProductGrid';

interface CategoryPageProps {
  params: Promise<{
    storeid: string;
    slug: string;
  }>;
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { storeid, slug } = await params;
  
  const categoryResult = await pool.query(
    `SELECT c.*, s.name as store_name 
     FROM categories c 
     JOIN stores s ON c.store_id = s.id 
     WHERE s.slug = $1 AND c.slug = $2`,
    [storeid, slug]
  );

  if (categoryResult.rows.length === 0) {
    return {
      title: 'Category Not Found',
    };
  }

  const category = categoryResult.rows[0];

  return {
    title: `${category.name} | ${category.store_name}`,
    description: category.description || `Shop ${category.name} at ${category.store_name}`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { storeid, slug } = await params;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  const categoryResult = await pool.query(
    'SELECT * FROM categories WHERE store_id = $1 AND slug = $2',
    [store.id, slug]
  );

  if (categoryResult.rows.length === 0) {
    notFound();
  }

  const category: Category = categoryResult.rows[0];

  const productsResult = await pool.query(
    `SELECT p.*, b.name as brand_name,
            (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as image_url
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     WHERE p.category_id = $1 
     ORDER BY p.created_at DESC`,
    [category.id]
  );

  const products = productsResult.rows;

  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href={`/${storeid}`} className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back to Shop
          </Link>
          <h1 className="text-4xl font-bold text-gray-900">{category.name}</h1>
          {category.description && (
            <p className="text-gray-600 mt-2">{category.description}</p>
          )}
        </div>

        <ProductGrid products={products} storeSlug={store.slug} />
      </div>
    </div>
  );
}

