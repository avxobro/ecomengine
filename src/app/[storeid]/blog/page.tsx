import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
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

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0 || storeid !== 'bubblo') {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  // Mock blog posts (replace with actual database query)
  const featuredPost = {
    id: 1,
    title: "The Ultimate Guide to Gut Health: What You Need to Know",
    excerpt: "Your gut microbiome plays a crucial role in your overall health. Discover how prebiotics can transform your wellbeing and why Bubblo is the perfect daily habit.",
    image: "/images/blog/gut-health-guide.jpg",
    category: "Gut Health",
    author: "Dr. Sarah Johnson",
    date: "2024-03-15",
    readTime: "8 min read"
  };

  const blogPosts = [
    {
      id: 2,
      title: "5 Refreshing Bubblo Mocktail Recipes",
      excerpt: "Elevate your next gathering with these delicious and gut-healthy mocktail recipes featuring Bubblo prebiotic sodas.",
      image: "/images/blog/mocktails.jpg",
      category: "Recipes",
      author: "Emma Williams",
      date: "2024-03-12",
      readTime: "5 min read"
    },
    {
      id: 3,
      title: "Why We Ditched Sugar: The Bubblo Story",
      excerpt: "Learn about our journey from frustrated soda lovers to prebiotic pioneers, and why we believe in zero-sugar refreshment.",
      image: "/images/blog/bubblo-story.jpg",
      category: "Brand",
      author: "Bubblo Team",
      date: "2024-03-10",
      readTime: "6 min read"
    },
    {
      id: 4,
      title: "Understanding Prebiotics vs Probiotics",
      excerpt: "What's the difference between prebiotics and probiotics? We break down the science in simple terms.",
      image: "/images/blog/prebiotics-explained.jpg",
      category: "Gut Health",
      author: "Dr. Sarah Johnson",
      date: "2024-03-08",
      readTime: "7 min read"
    },
    {
      id: 5,
      title: "How to Build Better Habits in 2024",
      excerpt: "Small changes lead to big results. Here's how swapping your daily soda can kickstart a healthier lifestyle.",
      image: "/images/blog/habits.jpg",
      category: "Wellness",
      author: "Jamie Parker",
      date: "2024-03-05",
      readTime: "4 min read"
    },
    {
      id: 6,
      title: "The Environmental Impact of Better Packaging",
      excerpt: "Sustainability matters. Learn about our commitment to 100% recyclable packaging and reducing our carbon footprint.",
      image: "/images/blog/sustainability.jpg",
      category: "Sustainability",
      author: "Bubblo Team",
      date: "2024-03-01",
      readTime: "6 min read"
    }
  ];

  const categories = ["All", "Gut Health", "Recipes", "Wellness", "Brand", "Sustainability"];

  return <BlogClient store={store} featuredPost={featuredPost} blogPosts={blogPosts} categories={categories} />;
}

