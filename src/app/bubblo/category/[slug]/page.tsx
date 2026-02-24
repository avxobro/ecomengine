import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import Link from 'next/link';
import pool from '@/lib/db';
import { Category, Store, Product } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import { ArrowRight, Sparkles, BookOpen, Clock } from 'lucide-react';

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
    readTime: '5 min read' // Simplified for grid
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

  // Components
  const CategoryFilters = (await import('@/components/storefront/bubblo/CategoryFilters')).default;

  return (
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden font-alan">
      {/* Hero */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#000000]">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">{category.name} Collection</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Pure <span className="text-[#FF4A5D]">Refreshment.</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto leading-tight">
            Soda, Reimagined for Your Gut 🫧
          </p>
        </div>
      </div>

      {/* Grid with Global Filters */}
      <div className="py-20 relative z-10 border-t border-white/5">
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
        <div className="py-24 md:py-40 bg-[#000000] border-t border-white/5 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none opacity-[0.03]">
            <div className="absolute top-0 right-0 w-[60%] h-[60%] bg-[#FF4A5D] rounded-full blur-[160px]"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 relative z-10">
            <div className="text-center mb-24">
              <h2 className="text-5xl md:text-7xl font-black text-white mb-8 uppercase bubblo-heading italic">The Bubblo <span className="text-[#93D1FD]">Intel</span></h2>
              <div className="h-2 w-24 bg-[#FF4A5D] mx-auto rounded-full"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
              {blogPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`${basePath}/blog/${post.slug}`}
                  className="group bg-[#1a1f14] rounded-[48px] overflow-hidden border border-white/5 hover:border-white/20 transition-all duration-500 hover:-translate-y-3 shadow-2xl"
                >
                  <article className="h-full flex flex-col">
                    <div className="h-48 relative overflow-hidden">
                      {post.image ? (
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="bg-black h-full flex items-center justify-center">
                          <BookOpen className="h-10 w-10 text-white/10" />
                        </div>
                      )}
                      <div className="absolute bottom-4 left-4">
                        <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-xl text-[8px] font-black uppercase text-white/60 tracking-widest flex items-center gap-2">
                          <Clock className="h-3 w-3 text-[#93D1FD]" /> {post.readTime}
                        </div>
                      </div>
                    </div>

                    <div className="p-8 flex flex-col flex-1">
                      <h3 className="text-xl font-black text-white mb-4 uppercase italic bubblo-heading leading-tight group-hover:text-[#FF4A5D] transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-white/40 text-sm font-bold italic uppercase tracking-tighter line-clamp-2 mb-8">
                        {post.excerpt}
                      </p>
                      <div className="mt-auto flex items-center justify-between group-hover:bg-white/5 -mx-8 px-8 -mb-8 py-5 transition-colors border-t border-white/5">
                        <span className="text-[10px] font-black uppercase tracking-widest text-white/20">Read Intel</span>
                        <ArrowRight className="h-5 w-5 text-[#93D1FD] group-hover:translate-x-2 transition-transform" />
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>

            <div className="mt-24 text-center">
              <Link href={`${basePath}/blog`} className="text-white/20 font-black uppercase italic tracking-[0.3em] hover:text-[#93D1FD] transition-colors">
                View Full Library 📚
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
