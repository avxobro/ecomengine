'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calendar, User, ArrowRight, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Store } from '@/lib/types';
import { toast } from 'sonner';

interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
}

interface BlogClientProps {
  store: Store;
  featuredPost: BlogPost;
  blogPosts: BlogPost[];
  categories: string[];
}

export default function BlogClient({ store, featuredPost, blogPosts, categories }: BlogClientProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  const filteredPosts = selectedCategory === 'All' 
    ? blogPosts 
    : blogPosts.filter(post => post.category === selectedCategory);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setNewsletterLoading(true);

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail, storeId: store.id }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || 'Successfully subscribed! 🎉');
        setNewsletterEmail('');
      } else {
        toast.error(data.error || 'Failed to subscribe');
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setNewsletterLoading(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="bg-[#FFEE3E] py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-6xl md:text-7xl font-black text-[#0F140A] mb-6 leading-tight font-zalando uppercase">
            The Bubblo Blog
          </h1>
          
          <p className="text-2xl text-[#0F140A] font-bold leading-relaxed font-alan">
            Gut health tips, recipes, and the latest from our team
          </p>
        </div>
      </div>

      {/* Featured Post */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center bg-[#8BD2FC] rounded-3xl overflow-hidden shadow-2xl">
            <div className="bg-gray-200 h-96 md:h-full flex items-center justify-center">
              <div className="text-center">
                <div className="text-8xl mb-4">📖</div>
                <p className="text-xl font-bold text-gray-600">Featured Article Image</p>
              </div>
            </div>

            <div className="p-12">
              <div className="inline-block bg-[#FF4A5D] text-white px-4 py-2 rounded-full mb-4 font-black text-sm uppercase">
                FEATURED
              </div>

              <h2 className="text-4xl font-black text-[#0F140A] mb-4 font-zalando">
                {featuredPost.title}
              </h2>

              <p className="text-lg text-[#0F140A] mb-6 leading-relaxed font-medium">
                {featuredPost.excerpt}
              </p>

              <div className="flex items-center gap-6 mb-6 text-[#0F140A] font-bold">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm">Mar 15, 2024</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="text-sm">{featuredPost.author}</span>
                </div>
                <div className="text-sm">{featuredPost.readTime}</div>
              </div>

              <Button
                size="lg"
                className="bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black text-lg px-8 py-6 shadow-xl hover:shadow-2xl transition-all uppercase"
              >
                Read Article
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Filter */}
      <div className="py-8 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-full font-black text-sm transition-all uppercase ${
                  category === selectedCategory
                    ? "bg-[#FF4A5D] text-white shadow-lg"
                    : "bg-white text-[#0F140A] hover:bg-[#FFEE3E] shadow-md"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Blog Grid */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:scale-105"
              >
                {/* Article Image */}
                <div className="bg-gray-200 h-64 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-2">✍️</div>
                    <p className="text-sm font-bold text-gray-600">Article Image</p>
                  </div>
                </div>

                {/* Article Content */}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Tag className="h-4 w-4 text-[#FF4A5D]" />
                    <span className="text-sm font-black text-[#FF4A5D] uppercase">
                      {post.category}
                    </span>
                  </div>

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
                    className="w-full border-2 border-[#0F140A] text-[#0F140A] hover:bg-[#8BD2FC] font-black uppercase"
                  >
                    Read More
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </article>
            ))}
          </div>

          {/* Load More */}
          <div className="text-center mt-12">
            <Button
              size="lg"
              className="bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black text-lg px-12 py-6 shadow-xl hover:shadow-2xl transition-all uppercase"
            >
              Load More Articles
            </Button>
          </div>
        </div>
      </div>

      {/* Newsletter CTA */}
      <div className="py-20 bg-[#FFEE3E]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="text-6xl mb-6">📬</div>
          <h2 className="text-5xl font-black text-[#0F140A] mb-6 font-zalando uppercase">
            Never Miss a Post
          </h2>
          <p className="text-xl text-[#0F140A] mb-8 font-bold font-alan">
            Get the latest gut health tips, recipes, and Bubblo news delivered to your inbox
          </p>

          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              disabled={newsletterLoading}
              required
              className="flex-1 px-6 py-4 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:outline-none focus:ring-2 focus:ring-[#FF4A5D] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={newsletterLoading}
              className="bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black px-8 py-6 rounded-full shadow-xl hover:shadow-2xl transition-all uppercase disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center"
            >
              {newsletterLoading ? 'Subscribing...' : 'Subscribe'}
              {!newsletterLoading && <ArrowRight className="ml-2 h-5 w-5" />}
            </button>
          </form>

          <p className="text-sm text-[#0F140A] mt-4 font-medium">
            Join 10,000+ Bubblo lovers getting weekly gut health tips
          </p>
        </div>
      </div>

      {/* Categories Section */}
      <div className="py-20 bg-[#8BD2FC]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4 font-zalando uppercase">
              Explore by Topic
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-8 text-center hover:scale-105 transition-transform cursor-pointer">
              <div className="text-5xl mb-4">🫧</div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-2 font-alan uppercase">Gut Health</h3>
              <p className="text-[#0F140A] font-medium">Science-backed insights and tips</p>
            </div>

            <div className="bg-white rounded-3xl p-8 text-center hover:scale-105 transition-transform cursor-pointer">
              <div className="text-5xl mb-4">🍹</div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-2 font-alan uppercase">Recipes</h3>
              <p className="text-[#0F140A] font-medium">Delicious Bubblo-inspired drinks</p>
            </div>

            <div className="bg-white rounded-3xl p-8 text-center hover:scale-105 transition-transform cursor-pointer">
              <div className="text-5xl mb-4">💪</div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-2 font-alan uppercase">Wellness</h3>
              <p className="text-[#0F140A] font-medium">Lifestyle and health tips</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

