import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Link from 'next/link';
import { Calendar, User, ArrowLeft, Clock, Sparkles } from 'lucide-react';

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
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden font-alan">
      {/* Article Hero Background */}
      <div className="absolute top-0 left-0 w-full h-[70vh] pointer-events-none opacity-40 overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[80%] h-[80%] bg-[#FF4A5D]/10 rounded-full blur-[160px]"></div>
        <div className="absolute top-[-20%] left-[-10%] w-[80%] h-[80%] bg-[#93D1FD]/10 rounded-full blur-[160px]"></div>
      </div>

      <article className="relative z-10 max-w-4xl mx-auto px-4 pt-44 pb-24 md:pt-60 md:pb-32">
        {/* Navigation Back */}
        <Link href={`${basePath}/blog`} className="inline-flex items-center gap-4 text-white/40 hover:text-white transition-colors mb-20 font-black uppercase italic tracking-widest text-xs group">
          <div className="bg-white/5 p-4 rounded-2xl group-hover:bg-[#FF4A5D] group-hover:text-white transition-all">
            <ArrowLeft className="h-6 w-6" strokeWidth={3} />
          </div>
          Back to Intel
        </Link>

        {/* Article Header */}
        <header className="mb-20">
          {article.is_featured && (
            <div className="bg-[#FF4A5D] text-white px-5 py-2 rounded-full font-black text-xs uppercase tracking-widest inline-flex items-center gap-2 mb-8 shadow-2xl">
              <Sparkles className="h-4 w-4 animate-pulse" />
              FEATURED ARTICLE
            </div>
          )}

          <h1 className="text-4xl md:text-7xl lg:text-8xl font-black text-white mb-10 leading-[1] bubblo-heading uppercase italic break-words">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-8 py-8 border-y border-white/5">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-[#FF4A5D]" />
              <span className="text-white/40 font-black uppercase italic text-sm tracking-widest">
                {new Date(publishDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-[#93D1FD]" />
              <span className="text-white/40 font-black uppercase italic text-sm tracking-widest">{author}</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-white/60" />
              <span className="text-white/40 font-black uppercase italic text-sm tracking-widest">{readTime}</span>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {article.image_url && (
          <div className="mb-20">
            <div className="relative rounded-[60px] overflow-hidden border border-white/5 shadow-3xl bg-[#1a1f14]">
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
            className="text-white prose prose-invert prose-lg md:prose-2xl max-w-none overflow-hidden
              prose-headings:bubblo-heading prose-headings:uppercase prose-headings:italic prose-headings:font-black prose-headings:tracking-tighter prose-headings:leading-tight
              prose-p:!text-white prose-p:font-bold prose-p:italic prose-p:uppercase prose-p:tracking-tighter prose-p:leading-relaxed
              prose-li:!text-white prose-li:font-bold prose-li:italic prose-li:uppercase prose-li:tracking-tighter
              prose-strong:!text-white prose-strong:font-black
              prose-a:text-[#FF4A5D] prose-a:no-underline hover:prose-a:text-[#93D1FD] transition-colors
              prose-blockquote:border-[#FF4A5D] prose-blockquote:bg-white/5 prose-blockquote:p-8 prose-blockquote:rounded-[32px] prose-blockquote:italic
              prose-img:rounded-[40px] prose-img:border prose-img:border-white/5 prose-img:shadow-2xl
              "
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
        </div>

        {/* Article Footer CTA */}
        <div className="mt-32 pt-20 border-t border-white/5 text-center">
          <h3 className="text-3xl font-black text-white/20 uppercase italic bubblo-heading mb-10 tracking-widest">Ready for your fix?</h3>
          <Link href={`${basePath}/category/get-your-bubblo`}>
            <button className="bg-white text-black hover:bg-[#93D1FD] px-10 py-5 md:px-16 md:py-7 rounded-full font-black text-xl md:text-2xl transition-all shadow-3xl uppercase italic active:scale-95">
              Shop Now 🫧
            </button>
          </Link>
        </div>
      </article>

      {/* Footer Bottom Padding */}
      <div className="pb-32"></div>
    </div>
  );
}
