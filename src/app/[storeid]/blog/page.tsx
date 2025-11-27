import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import BlogClient from './BlogClient';

interface BlogPageProps {
  params: Promise<{
    storeid: string;
  }>;
}

export async function generateMetadata({ params }: BlogPageProps) {
  const { storeid } = await params;
  
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    return {};
  }

  const store: Store = storeResult.rows[0];

  return {
    title: `Blog - ${store.name}`,
    description: 'Tips, recipes, gut health insights, and the latest from Bubblo.',
  };
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { storeid } = await params;

  // Get hostname for basePath
  const headersList = await headers();
  const forwardedHost = headersList.get('x-forwarded-host');
  const host = forwardedHost || headersList.get('host') || '';
  const hostname = host.split(':')[0].toLowerCase();

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0 || storeid !== 'bubblo') {
    notFound();
  }

  const store: Store = storeResult.rows[0];
  const basePath = getStoreBasePath(store.slug, hostname);

  // Fetch published blog articles for this store
  const blogsResult = await pool.query(
    `SELECT * FROM blog_articles 
     WHERE store_id = $1 AND is_published = true 
     ORDER BY is_featured DESC, published_at DESC NULLS LAST, created_at DESC`,
    [store.id]
  );

  const allBlogs = blogsResult.rows;
  const featuredPost = allBlogs.find(blog => blog.is_featured) || allBlogs[0] || null;
  const blogPosts = allBlogs.filter(blog => !blog.is_featured || blog.id !== featuredPost?.id);

  // Calculate read time (rough estimate: 200 words per minute)
  const calculateReadTime = (content: string) => {
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  // Format blog posts for the component
  const formattedFeaturedPost = featuredPost ? {
    id: featuredPost.id,
    slug: featuredPost.slug,
    title: featuredPost.title,
    excerpt: featuredPost.excerpt || featuredPost.content.substring(0, 150) + '...',
    image: featuredPost.image_url || '/images/blog/placeholder.jpg',
    author: featuredPost.author || 'Bubblo Team',
    date: featuredPost.published_at || featuredPost.created_at,
    readTime: calculateReadTime(featuredPost.content)
  } : null;

  const formattedBlogPosts = blogPosts.map(blog => ({
    id: blog.id,
    slug: blog.slug,
    title: blog.title,
    excerpt: blog.excerpt || blog.content.substring(0, 150) + '...',
    image: blog.image_url || '/images/blog/placeholder.jpg',
    author: blog.author || 'Bubblo Team',
    date: blog.published_at || blog.created_at,
    readTime: calculateReadTime(blog.content)
  }));

  return <BlogClient store={store} basePath={basePath} featuredPost={formattedFeaturedPost} blogPosts={formattedBlogPosts} />;
}

