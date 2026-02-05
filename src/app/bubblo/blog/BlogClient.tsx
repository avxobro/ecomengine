'use client';

import Link from 'next/link';
import { Calendar, User, ArrowRight } from 'lucide-react';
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
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative bg-[#E8E6FF] py-20 pb-28 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h1 className="text-6xl md:text-7xl font-black text-[#0F140A] mb-6 leading-tight bubblo-heading uppercase">
            The Bubblo Blog
          </h1>
          
          <p className="text-2xl text-[#0F140A] font-bold leading-relaxed font-alan">
            Gut health tips, recipes, and the latest from our team
          </p>
        </div>
        
        {/* Decorative wave at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z" fill="white"/>
          </svg>
        </div>
      </div>

      {/* Featured Post */}
      {featuredPost && (
        <div className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center bg-[#FFFFFF] rounded-3xl overflow-hidden shadow-2xl">
              <div className="h-96 md:h-full relative overflow-hidden">
                {featuredPost.image ? (
                  <img 
                    src={featuredPost.image} 
                    alt={featuredPost.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="bg-gray-200 h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-8xl mb-4">📖</div>
                      <p className="text-xl font-bold text-gray-600">Article Image</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-12">
                <div className="inline-block bg-[#FF4A5D] text-white px-4 py-2 rounded-full mb-4 font-black text-sm uppercase">
                  FEATURED
                </div>

                <h2 className="text-4xl font-black text-[#0F140A] mb-4 bubblo-heading">
                  {featuredPost.title}
                </h2>

                <p className="text-lg text-[#0F140A] mb-6 leading-relaxed font-medium">
                  {featuredPost.excerpt}
                </p>

                <div className="flex items-center gap-6 mb-6 text-[#0F140A] font-bold">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">
                      {new Date(featuredPost.date).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span className="text-sm">{featuredPost.author}</span>
                  </div>
                  <div className="text-sm">{featuredPost.readTime}</div>
                </div>

                <Link href={`${basePath}/blog/${featuredPost.slug}`}>
                  <Button
                    size="lg"
                    className="bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black text-lg px-8 py-6 shadow-xl hover:shadow-2xl transition-all uppercase"
                  >
                    Read Article
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Blog Grid */}
      {blogPosts.length > 0 && (
        <div className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {blogPosts.map((post) => (
                <Link 
                  key={post.id}
                  href={`${basePath}/blog/${post.slug}`}
                  className="block bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:scale-105"
                >
                  <article>
                    {/* Article Image */}
                    <div className="h-64 relative overflow-hidden">
                      {post.image ? (
                        <img 
                          src={post.image} 
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="bg-gray-200 h-full flex items-center justify-center">
                          <div className="text-center">
                            <div className="text-6xl mb-2">✍️</div>
                            <p className="text-sm font-bold text-gray-600">Article Image</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Article Content */}
                    <div className="p-6">
                      <h3 className="text-2xl font-black text-[#0F140A] mb-3 font-alan line-clamp-2 uppercase">
                        {post.title}
                      </h3>

                      <p className="text-[#0F140A] mb-4 leading-relaxed font-medium line-clamp-3">
                        {post.excerpt}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-[#0F140A] mb-4 font-bold">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(post.date).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })}</span>
                        </div>
                        <span>•</span>
                        <span>{post.readTime}</span>
                      </div>

                      <Button
                        variant="outline"
                        className="w-full border-2 border-[#0F140A] text-[#0F140A] hover:bg-[#FFFFFF] font-black uppercase"
                      >
                        Read More
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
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
        <div className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-xl text-gray-600">No blog articles available yet. Check back soon!</p>
          </div>
        </div>
      )}

    </div>
  );
}

