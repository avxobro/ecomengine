import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Link from 'next/link';
import { Calendar, User, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BlogArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    return {
      title: 'Article Not Found',
    };
  }

  const store: Store = storeResult.rows[0];

  const articleResult = await pool.query(
    `SELECT * FROM blog_articles 
     WHERE store_id = $1 AND slug = $2 AND is_published = true`,
    [store.id, slug]
  );

  if (articleResult.rows.length === 0) {
    return {
      title: 'Article Not Found',
    };
  }

  const article = articleResult.rows[0];

  return {
    title: `${article.title} | ${store.name} Blog`,
    description: article.excerpt || article.content.substring(0, 160),
    openGraph: {
      title: article.title,
      description: article.excerpt || article.content.substring(0, 160),
      images: article.image_url ? [article.image_url] : [],
    },
  };
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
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

  // Fetch the blog article
  const articleResult = await pool.query(
    `SELECT * FROM blog_articles 
     WHERE store_id = $1 AND slug = $2 AND is_published = true`,
    [store.id, slug]
  );

  if (articleResult.rows.length === 0) {
    notFound();
  }

  const article = articleResult.rows[0];

  // Calculate read time (rough estimate: 200 words per minute)
  const calculateReadTime = (content: string) => {
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  const readTime = calculateReadTime(article.content);
  const publishDate = article.published_at || article.created_at;
  const author = article.author || 'Bubblo Team';

  return (
    <div className="bg-white min-h-screen">
      {/* Back to Blog Button */}
      <div className="bg-[#FFEE3E] border-b-2 border-[#0F140A]">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link href={`${basePath}/blog`}>
            <Button
              variant="ghost"
              className="text-[#0F140A] hover:bg-[#8BD2FC] font-black uppercase"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blog
            </Button>
          </Link>
        </div>
      </div>

      {/* Article Header Image */}
      {article.image_url && (
        <div className="max-w-4xl mx-auto px-4 pt-12 pb-8">
          <div className="relative overflow-hidden rounded-2xl">
            <img
              src={article.image_url}
              alt={article.title}
              className="w-full h-auto"
            />
          </div>
        </div>
      )}

      {/* Article Content */}
      <article className="max-w-5xl mx-auto px-4 py-12">
        {/* Article Meta */}
        <div className="mb-8">
          {article.is_featured && (
            <div className="inline-block bg-[#FF4A5D] text-white px-4 py-2 rounded-full mb-4 font-black text-sm uppercase">
              FEATURED
            </div>
          )}
          
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-6 leading-tight font-zalando uppercase">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-[#0F140A] font-bold mb-8">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <span>
                {new Date(publishDate).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5" />
              <span>{author}</span>
            </div>
            <div className="text-[#0F140A]">{readTime}</div>
          </div>
        </div>

        {/* Article Body */}
        <div className="max-w-none">
          <div 
            className="prose prose-lg max-w-none text-[#0F140A] prose-headings:text-[#0F140A] prose-p:text-[#0F140A] prose-a:text-[#FF4A5D] prose-a:no-underline hover:prose-a:underline prose-strong:text-[#0F140A] prose-ul:text-[#0F140A] prose-ol:text-[#0F140A] prose-li:text-[#0F140A] prose-blockquote:text-[#0F140A] prose-blockquote:border-[#8BD2FC]"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
        </div>

        {/* Back to Blog CTA */}
        <div className="mt-16 pt-8 border-t-2 border-[#0F140A]">
          <Link href={`${basePath}/blog`}>
            <Button
              size="lg"
              className="bg-[#8BD2FC] text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white font-black text-lg px-8 py-6 shadow-xl hover:shadow-2xl transition-all uppercase"
            >
              <ArrowLeft className="mr-2 h-5 w-5" />
              Back to All Articles
            </Button>
          </Link>
        </div>
      </article>
    </div>
  );
}

