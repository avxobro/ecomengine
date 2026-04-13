import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Link from 'next/link';
import { Calendar, User, ArrowLeft, Clock } from 'lucide-react';

interface BlogArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: BlogArticlePageProps) {
  const { slug } = await params;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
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
    ['fonzo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];
  const basePath = getStoreBasePath('fonzo', hostname);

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
  const author = article.author || 'Fonzo Team';

  return (
    <div className="bg-white min-h-screen text-[#1a1a2e] overflow-x-hidden">
      <article className="relative z-10 max-w-4xl mx-auto px-4 pt-44 pb-24 md:pt-60 md:pb-32">
        {/* Navigation Back */}
        <Link href={`${basePath}/blog`} className="inline-flex items-center gap-4 text-gray-400 hover:text-[#0066CC] transition-colors mb-20 font-black uppercase tracking-widest text-xs group">
          <div className="bg-[#F0F2F5] p-4 rounded-2xl group-hover:bg-[#0066CC] group-hover:text-white transition-all">
            <ArrowLeft className="h-6 w-6" strokeWidth={3} />
          </div>
          Back to Blog
        </Link>

        {/* Article Header */}
        <header className="mb-20">
          {article.is_featured && (
            <div className="bg-[#0066CC] text-white px-5 py-2 rounded-full font-black text-xs uppercase tracking-widest inline-flex items-center gap-2 mb-8 shadow-lg">
              FEATURED ARTICLE
            </div>
          )}

          <h1 className="text-4xl md:text-7xl lg:text-8xl font-black text-[#1a1a2e] mb-10 leading-[1] fonzo-heading uppercase break-words">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-8 py-8 border-y border-gray-200">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-[#0066CC]" />
              <span className="text-gray-500 font-black uppercase text-sm tracking-widest">
                {new Date(publishDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-[#0066CC]" />
              <span className="text-gray-500 font-black uppercase text-sm tracking-widest">{author}</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-gray-400" />
              <span className="text-gray-500 font-black uppercase text-sm tracking-widest">{readTime}</span>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {article.image_url && (
          <div className="mb-20">
            <div className="relative rounded-[60px] overflow-hidden border border-gray-200 shadow-xl bg-[#F0F2F5]">
              <img
                src={article.image_url}
                alt={article.title}
                className="w-full h-auto max-h-[600px] object-cover"
              />
            </div>
          </div>
        )}

        {/* Content Body */}
        <div className="relative">
          <div
            className="text-[#1a1a2e] prose prose-lg md:prose-2xl max-w-none overflow-hidden
              prose-headings:fonzo-heading prose-headings:uppercase prose-headings:font-black prose-headings:tracking-tighter prose-headings:leading-tight
              prose-p:!text-gray-600 prose-p:font-bold prose-p:uppercase prose-p:tracking-tighter prose-p:leading-relaxed
              prose-li:!text-gray-600 prose-li:font-bold prose-li:uppercase prose-li:tracking-tighter
              prose-strong:!text-[#1a1a2e] prose-strong:font-black
              prose-a:text-[#0066CC] prose-a:no-underline hover:prose-a:text-[#004999] transition-colors
              prose-blockquote:border-[#0066CC] prose-blockquote:bg-[#F0F2F5] prose-blockquote:p-8 prose-blockquote:rounded-[32px]
              prose-img:rounded-[40px] prose-img:border prose-img:border-gray-200 prose-img:shadow-lg
              "
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
        </div>

        {/* Article Footer CTA */}
        <div className="mt-32 pt-20 border-t border-gray-200 text-center">
          <h3 className="text-3xl font-black text-gray-300 uppercase fonzo-heading mb-10 tracking-widest">Ready for a refreshing change?</h3>
          <Link href={`${basePath}/category/get-your-fonzo`}>
            <button className="bg-[#0066CC] text-white hover:bg-[#004999] px-10 py-5 md:px-16 md:py-7 rounded-full font-black text-xl md:text-2xl transition-all shadow-lg uppercase active:scale-95">
              Shop Now
            </button>
          </Link>
        </div>
      </article>

      {/* Footer Bottom Padding */}
      <div className="pb-32"></div>
    </div>
  );
}
