'use client';

import Link from 'next/link';
import { Calendar, User, ArrowRight, Sparkles, Clock, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Store } from '@/lib/types';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  author: string;
  date: string;
  readTime: string;
}

interface BlogClientProps {
  store: Store;
  basePath: string;
  featuredPost: BlogPost | null;
  blogPosts: BlogPost[];
}

export default function BlogClient({ store, basePath, featuredPost, blogPosts }: BlogClientProps) {

  return (
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden font-alan">
      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#000000]">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Knowledge base</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            The <span className="text-[#FF4A5D]">Bubblo</span> Blog
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto leading-tight">
            Gut health tips, recipes, and the latest from our team 📖
          </p>
        </div>
      </div>

      {/* Featured Post */}
      {featuredPost && (
        <div className="py-20 relative z-10">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-0 bg-[#1a1f14] rounded-[60px] overflow-hidden border border-white/5 shadow-3xl group">
              <div className="h-[400px] lg:h-full relative overflow-hidden">
                {featuredPost.image ? (
                  <img
                    src={featuredPost.image}
                    alt={featuredPost.title}
                    className="w-full h-full object-cover transition-transform duration-[5000ms] group-hover:scale-110"
                  />
                ) : (
                  <div className="bg-black h-full flex items-center justify-center">
                    <BookOpen className="h-20 w-20 text-white/10" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent lg:hidden"></div>
                <div className="absolute top-10 left-10">
                  <div className="bg-[#FF4A5D] text-white px-6 py-2 rounded-full font-black text-xs uppercase tracking-widest shadow-2xl flex items-center gap-2">
                    <Sparkles className="h-4 w-4 animate-pulse" />
                    FEATURED READ
                  </div>
                </div>
              </div>

              <div className="p-10 md:p-20 flex flex-col justify-center">
                <div className="flex items-center gap-6 mb-8 text-white/30 font-black text-xs uppercase tracking-[0.2em] italic">
                  <span className="flex items-center gap-2 shadow-sm bg-black/50 px-3 py-1 rounded-lg"><Clock className="h-4 w-4 text-[#93D1FD]" /> {featuredPost.readTime}</span>
                  <span className="flex items-center gap-2 shadow-sm bg-black/50 px-3 py-1 rounded-lg"><User className="h-4 w-4 text-[#FF4A5D]" /> {featuredPost.author}</span>
                </div>

                <h2 className="text-4xl md:text-6xl font-black text-white mb-8 bubblo-heading leading-[1.1] uppercase italic">
                  {featuredPost.title}
                </h2>

                <p className="text-xl text-white/40 mb-12 leading-relaxed font-bold italic uppercase tracking-tighter line-clamp-3">
                  {featuredPost.excerpt}
                </p>

                <Link href={`${basePath}/blog/${featuredPost.slug}`} className="group/btn">
                  <button className="bg-white text-black hover:bg-[#93D1FD] px-12 py-6 rounded-full font-black text-xl transition-all shadow-2xl uppercase italic flex items-center gap-4">
                    Dive In
                    <ArrowRight className="h-6 w-6 group-hover/btn:translate-x-2 transition-transform" strokeWidth={4} />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Blog Grid */}
      {blogPosts.length > 0 && (
        <div className="py-24 md:py-40 border-t border-white/5 bg-[#000000]">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
              {blogPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`${basePath}/blog/${post.slug}`}
                  className="group bg-[#1a1f14] rounded-[48px] overflow-hidden border border-white/5 hover:border-white/20 transition-all duration-500 hover:-translate-y-4 shadow-2xl"
                >
                  <article className="h-full flex flex-col">
                    <div className="h-72 relative overflow-hidden">
                      {post.image ? (
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                        />
                      ) : (
                        <div className="bg-black h-full flex items-center justify-center">
                          <BookOpen className="h-12 w-12 text-white/10" />
                        </div>
                      )}
                      <div className="absolute bottom-6 left-6">
                        <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/70">
                          <Clock className="h-3 w-3 text-[#93D1FD]" /> {post.readTime}
                        </div>
                      </div>
                    </div>

                    <div className="p-10 flex flex-col flex-1">
                      <h3 className="text-2xl font-black text-white mb-6 bubblo-heading leading-tight uppercase italic group-hover:text-[#FF4A5D] transition-colors line-clamp-2">
                        {post.title}
                      </h3>

                      <p className="text-white/30 mb-10 leading-relaxed font-bold italic uppercase tracking-tighter line-clamp-3">
                        {post.excerpt}
                      </p>

                      <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between group-hover:bg-white/5 -mx-10 px-10 -mb-10 py-8 transition-colors">
                        <span className="text-xs font-black text-white/20 uppercase tracking-[0.2em]">{post.author}</span>
                        <ArrowRight className="h-6 w-6 text-[#93D1FD] group-hover:translate-x-2 transition-transform" strokeWidth={3} />
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {blogPosts.length === 0 && !featuredPost && (
        <div className="py-40 text-center">
          <div className="bg-[#1a1f14] w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-10 border border-white/5">
            <BookOpen className="h-10 w-10 text-white/20" />
          </div>
          <p className="text-2xl font-black text-white/30 uppercase italic tracking-widest bubblo-heading">Quiet in here. check back soon.</p>
        </div>
      )}

      {/* Bottom Spacer */}
      <div className="pb-32"></div>
    </div>
  );
}
