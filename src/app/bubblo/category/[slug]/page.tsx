import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import Link from 'next/link';
import pool from '@/lib/db';
import { Category, Store, Product } from '@/lib/types';
import ProductGrid from '@/components/storefront/default/ProductGrid';
import { getStoreBasePath } from '@/lib/store-utils';

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  
  const categoryResult = await pool.query(
    `SELECT c.*, s.name as store_name 
     FROM categories c 
     JOIN stores s ON c.store_id = s.id 
     WHERE s.slug = $1 AND c.slug = $2`,
    ['bubblo', slug]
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
  const { slug } = await params;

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

  const categoryResult = await pool.query(
    'SELECT * FROM categories WHERE store_id = $1 AND slug = $2',
    [store.id, slug]
  );

  if (categoryResult.rows.length === 0) {
    notFound();
  }

  const category: Category = categoryResult.rows[0];

  // Fetch products with variants for filtering
  const productsResult = await pool.query(
    `SELECT DISTINCT 
      p.*, 
      b.name as brand_name,
      (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as image_url,
      COALESCE(
        (SELECT json_agg(DISTINCT vov.display_value ORDER BY vov.display_value) 
         FROM product_variants pv
         INNER JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
         INNER JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
         INNER JOIN variant_options vo ON vo.id = vov.variant_option_id
         WHERE pv.product_id = p.id 
           AND pv.is_active = true
           AND vo.display_name ILIKE '%pack%'
        ),
        '[]'::json
      ) as pack_sizes
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     WHERE p.category_id = $1 
     ORDER BY p.created_at DESC`,
    [category.id]
  );

  const products = productsResult.rows.map((product: any) => ({
    ...product,
    pack_sizes: product.pack_sizes || [],
  }));

  // Fetch brands for this category
  const brandsResult = await pool.query(
    `SELECT DISTINCT b.id, b.name
     FROM brands b
     INNER JOIN products p ON b.id = p.brand_id
     WHERE p.category_id = $1 AND p.brand_id IS NOT NULL
     ORDER BY b.name`,
    [category.id]
  );

  const brands = brandsResult.rows;

  // Use Bubblo-specific design
  const BubbloProductGrid = (await import('@/components/storefront/bubblo/ProductGrid')).default;
  const CategoryFilters = (await import('@/components/storefront/bubblo/CategoryFilters')).default;
  
  return (
    <div className="bg-white">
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

      {/* Cards Image */}
      <div className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <img
            src="/images/content/cards.png"
            alt="Product Cards"
            className="w-full h-auto rounded-2xl shadow-2xl"
          />
        </div>
      </div>

      {/* Products with Filters */}
      <div className="bg-[#FF4A5D] py-16">
        <div className="max-w-7xl mx-auto px-4">
          <CategoryFilters 
            products={products} 
            brands={brands}
            storeSlug="bubblo" 
            basePath={basePath}
          />
        </div>
      </div>
    </div>
  );
}

