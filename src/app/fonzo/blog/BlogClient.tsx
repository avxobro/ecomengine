'use client';

import Link from 'next/link';
import { Calendar, User, ArrowRight, Clock, BookOpen } from 'lucide-react';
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
    <div className="bg-white min-h-screen text-[#1a1a2e] overflow-x-hidden">
      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#002244]">
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#FFD000] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Latest News</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none fonzo-heading uppercase">
            The <span className="text-[#FFD000]">Fonzo</span> Blog
          </h1>
          <p className="text-white/60 text-xl font-black tracking-widest uppercase max-w-2xl mx-auto leading-tight">
            Refreshment tips, recipes, and the latest from our team
          </p>
        </div>
      </div>

      {/* Featured Post */}
      {featuredPost && (
        <div className="py-20 relative z-10">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-0 bg-white rounded-[60px] overflow-hidden border border-gray-200 shadow-xl group">
              <div className="h-[400px] lg:h-full relative overflow-hidden">
                {featuredPost.image ? (
                  <img
                    src={featuredPost.image}
                    alt={featuredPost.title}
                    className="w-full h-full object-cover transition-transform duration-[5000ms] group-hover:scale-110"
                  />
                ) : (
                  <div className="bg-[#F0F2F5] h-full flex items-center justify-center">
                    <BookOpen className="h-20 w-20 text-gray-200" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors lg:hidden"></div>
                <div className="absolute top-10 left-10">
                  <div className="bg-[#0066CC] text-white px-6 py-2 rounded-full font-black text-xs uppercase tracking-widest shadow-lg flex items-center gap-2">
                    FEATURED READ
                  </div>
                </div>
              </div>

              <div className="p-10 md:p-20 flex flex-col justify-center">
                <div className="flex items-center gap-6 mb-8 text-gray-400 font-black text-xs uppercase tracking-[0.2em]">
                  <span className="flex items-center gap-2 bg-[#F0F2F5] px-3 py-1 rounded-lg"><Clock className="h-4 w-4 text-[#0066CC]" /> {featuredPost.readTime}</span>
                  <span className="flex items-center gap-2 bg-[#F0F2F5] px-3 py-1 rounded-lg"><User className="h-4 w-4 text-[#0066CC]" /> {featuredPost.author}</span>
                </div>

                <h2 className="text-4xl md:text-6xl font-black text-[#1a1a2e] mb-8 fonzo-heading leading-[1.1] uppercase">
                  {featuredPost.title}
                </h2>

                <p className="text-xl text-gray-500 mb-12 leading-relaxed font-bold uppercase tracking-tighter line-clamp-3">
                  {featuredPost.excerpt}
                </p>

                <Link href={`${basePath}/blog/${featuredPost.slug}`} className="group/btn">
                  <button className="bg-[#0066CC] text-white hover:bg-[#004999] px-12 py-6 rounded-full font-black text-xl transition-all shadow-lg uppercase flex items-center gap-4">
                    Read More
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
        <div className="py-24 md:py-40 border-t border-gray-200 bg-[#F0F2F5]">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
              {blogPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`${basePath}/blog/${post.slug}`}
                  className="group bg-white rounded-[48px] overflow-hidden border border-gray-200 hover:border-[#0066CC]/30 transition-all duration-500 hover:-translate-y-4 shadow-md"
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
                        <div className="bg-[#F0F2F5] h-full flex items-center justify-center">
                          <BookOpen className="h-12 w-12 text-gray-200" />
                        </div>
                      )}
                      <div className="absolute bottom-6 left-6">
                        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-600">
                          <Clock className="h-3 w-3 text-[#0066CC]" /> {post.readTime}
                        </div>
                      </div>
                    </div>

                    <div className="p-10 flex flex-col flex-1">
                      <h3 className="text-2xl font-black text-[#1a1a2e] mb-6 fonzo-heading leading-tight uppercase group-hover:text-[#0066CC] transition-colors line-clamp-2">
                        {post.title}
                      </h3>

                      <p className="text-gray-500 mb-10 leading-relaxed font-bold uppercase tracking-tighter line-clamp-3">
                        {post.excerpt}
                      </p>

                      <div className="mt-auto pt-8 border-t border-gray-200 flex items-center justify-between group-hover:bg-[#F0F2F5] -mx-10 px-10 -mb-10 py-8 transition-colors">
                        <span className="text-xs font-black text-gray-300 uppercase tracking-[0.2em]">{post.author}</span>
                        <ArrowRight className="h-6 w-6 text-[#0066CC] group-hover:translate-x-2 transition-transform" strokeWidth={3} />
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
          <div className="bg-[#F0F2F5] w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-10 border border-gray-200">
            <BookOpen className="h-10 w-10 text-gray-300" />
          </div>
          <p className="text-2xl font-black text-gray-400 uppercase tracking-widest fonzo-heading">No posts yet. Check back soon.</p>
        </div>
      )}

      {/* Bottom Spacer */}
      <div className="pb-32"></div>
    </div>
  );
}
