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
    `SELECT 
      p.*, 
      b.name as brand_name,
      (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as image_url,
      ARRAY(
        SELECT url
        FROM product_images pi
        WHERE pi.product_id = p.id
        ORDER BY pi.display_order ASC, pi.created_at ASC
      ) as images,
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
     WHERE p.category_id = $1 AND (p.is_wholesale IS NULL OR p.is_wholesale = false)
     ORDER BY p.created_at DESC`,
    [category.id]
  );

  const products = productsResult.rows.map((product: any) => ({
    ...product,
    pack_sizes: product.pack_sizes || [],
  }));

  // Fetch published blog articles for this store
  const blogsResult = await pool.query(
    `SELECT * FROM blog_articles 
     WHERE store_id = $1 AND is_published = true 
     ORDER BY is_featured DESC, published_at DESC NULLS LAST, created_at DESC
     LIMIT 4`,
    [store.id]
  );

  const blogPosts = blogsResult.rows.map(blog => ({
    id: blog.id,
    slug: blog.slug,
    title: blog.title,
    excerpt: blog.excerpt || blog.content.substring(0, 150) + '...',
    image: blog.image_url || '/images/blog/placeholder.jpg',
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
      <div className="relative bg-[#E8E6FF] py-16 pb-40 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-[#0F140A] mb-4 bubblo-heading leading-tight">
            Pure Refreshment.<br className="block md:hidden" /> Proven Goodness
          </h1>
          <p className="text-xl text-[#0F140A] font-medium max-w-2xl mx-auto">
            Soda, Reimagined for Your Gut
          </p>
        </div>

        {/* Decorative wave at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z" fill="white" />
          </svg>
        </div>
      </div>

      {/* Products with Filters */}
      <div className="bg-[#fefefe] py-16">
        <div className="max-w-7xl mx-auto px-4">
          <CategoryFilters
            products={products}
            brands={brands}
            storeSlug="bubblo"
            basePath={basePath}
          />
        </div>
      </div>

      {/* Blogs Section */}
      {blogPosts.length > 0 && (
        <div className="bg-[#FFF7E5] py-20 pb-32">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-5xl font-black text-[#0F140A] mb-12 uppercase bubblo-heading text-center">The Bubblo Digest</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {blogPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`${basePath}/blog/${post.slug}`}
                  className="block bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:scale-105"
                >
                  <article>
                    {/* Article Image */}
                    <div className="h-48 relative overflow-hidden">
                      {post.image ? (
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="bg-gray-200 h-full flex items-center justify-center">
                          <div className="text-center">
                            <div className="text-4xl mb-2">✍️</div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Article Content */}
                    <div className="p-6">
                      <h3 className="text-xl font-black text-[#0F140A] mb-3 font-alan line-clamp-2 uppercase leading-tight">
                        {post.title}
                      </h3>

                      <p className="text-[#0F140A] text-sm mb-4 leading-relaxed font-medium line-clamp-2">
                        {post.excerpt}
                      </p>

                      <div className="flex items-center text-[#FF4A5D] font-black uppercase text-sm">
                        Read More
                        <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

