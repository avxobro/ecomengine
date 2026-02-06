import { notFound } from 'next/navigation';
import Link from 'next/link';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Product, Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import AddToCartButton from '@/components/storefront/default/AddToCartButton';
import WishlistButton from '@/components/storefront/default/WishlistButton';

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;

  const productResult = await pool.query(
    `SELECT p.*, s.name as store_name 
     FROM products p 
     JOIN stores s ON p.store_id = s.id 
     WHERE s.slug = $1 AND p.slug = $2`,
    ['bubblo', slug]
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

export function generateViewport() {
  return {
    themeColor: '#FF4A5D',
    width: 'device-width',
    initialScale: 1,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  // Get hostname for basePath calculation
  const headersList = await headers();
  const hostname = headersList.get('x-forwarded-host')?.split(':')[0] || headersList.get('host')?.split(':')[0] || '';

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];
  const basePath = getStoreBasePath(store.slug, hostname);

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

  // Fetch product variants with their inventory and options
  const variantsResult = await pool.query(
    `SELECT 
      pv.*,
      i.quantity,
      i.reserved,
      COALESCE(
        json_agg(
          json_build_object(
            'option_name', vo.name,
            'option_display_name', vo.display_name,
            'value', vov.value,
            'display_value', vov.display_value
          ) ORDER BY vo.display_name
        ) FILTER (WHERE vo.id IS NOT NULL),
        '[]'
      ) as options
    FROM product_variants pv
    LEFT JOIN inventory i ON i.product_variant_id = pv.id
    LEFT JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
    LEFT JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
    LEFT JOIN variant_options vo ON vo.id = vov.variant_option_id
    WHERE pv.product_id = $1 AND pv.is_active = true
    GROUP BY pv.id, i.quantity, i.reserved
    ORDER BY pv.is_default DESC, pv.created_at`,
    [product.id]
  );

  // Fetch related products (same category or brand, excluding current product)
  const relatedProductsResult = await pool.query(
    `SELECT p.*, b.name as brand_name,
            (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as image_url
     FROM products p
     LEFT JOIN brands b ON p.brand_id = b.id
     WHERE p.store_id = $1 
       AND p.id != $2
       AND (p.category_id = $3 OR p.brand_id = $4)
       AND (p.is_wholesale IS NULL OR p.is_wholesale = false)
     ORDER BY 
       CASE WHEN p.category_id = $3 THEN 1 ELSE 2 END,
       p.created_at DESC
     LIMIT 5`,
    [store.id, product.id, product.category_id, product.brand_id]
  );

  const relatedProducts = relatedProductsResult.rows;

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

  // Use custom Bubblo product view
  const BubbloProductView = (await import('@/components/storefront/bubblo/ProductView')).default;
  return (
    <BubbloProductView
      product={product}
      images={imagesResult.rows}
      variants={variantsResult.rows}
      storeSlug="bubblo"
      relatedProducts={relatedProducts}
      basePath={basePath}
      blogPosts={blogPosts}
    />
  );
}
