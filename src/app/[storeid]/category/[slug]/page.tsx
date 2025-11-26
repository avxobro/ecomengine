import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import Link from 'next/link';
import pool from '@/lib/db';
import { Category, Store, Product } from '@/lib/types';
import ProductGrid from '@/components/storefront/ProductGrid';
import { getStoreBasePath } from '@/lib/store-utils';
import { ArrowLeft } from 'lucide-react';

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

  // Use Bubblo-specific design for Bubblo store
  if (storeid === 'bubblo') {
    const BubbloProductGrid = (await import('@/components/storefront/bubblo/ProductGrid')).default;
    
    return (
      <div className="bg-white">
        {/* Header */}
        <div className="bg-[#FFEE3E] py-6">
          <div className="max-w-7xl mx-auto px-4">
            <Link 
              href={basePath || '/'} 
              className="inline-flex items-center gap-2 text-[#0F140A] hover:text-[#FF4A5D] font-bold transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              ← Back to Shop
            </Link>
          </div>
        </div>

        {/* Hero */}
        <div className="bg-[#8BD2FC] py-16">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h1 className="text-6xl md:text-7xl font-black text-[#0F140A] mb-4 bubblo-heading">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-xl text-[#0F140A] font-medium max-w-2xl mx-auto">
                {category.description}
              </p>
            )}
          </div>
        </div>

        {/* Products */}
        <div className="bg-[#0F140A] py-16">
          <div className="max-w-7xl mx-auto px-4">
            <BubbloProductGrid products={products} storeSlug={store.slug} basePath={basePath} />
          </div>
        </div>
      </div>
    );
  }

  // Default category page for other stores
  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href={basePath || '/'} className="text-blue-600 hover:underline mb-4 inline-block">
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

