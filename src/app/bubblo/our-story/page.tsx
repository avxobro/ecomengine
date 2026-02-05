import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Link from 'next/link';
import { Heart, Lightbulb, Users, Target, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export async function generateMetadata() {
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    return {};
  }

  const store: Store = storeResult.rows[0];

  return {
    title: `Our Story - ${store.name}`,
    description: 'Discover the story behind Bubblo and our mission to revolutionize refreshment with gut-healthy prebiotic sodas.',
  };
}

export default async function OurStoryPage() {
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

  // Fetch first category for dynamic links
  const categoriesResult = await pool.query(
    'SELECT slug FROM categories WHERE store_id = $1 AND parent_id IS NULL ORDER BY name LIMIT 1',
    [store.id]
  );
  const firstCategorySlug = categoriesResult.rows[0]?.slug || 'drinks';

  // Helper to create links
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="bg-[#FFFFFF] py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-6xl md:text-7xl font-black text-[#0F140A] mb-6 leading-tight">
            Our Story
          </h1>
          
          <p className="text-2xl text-[#0F140A] font-medium leading-relaxed">
            How we went from frustrated soda lovers to prebiotic pioneers
          </p>
        </div>
      </div>

      {/* The Beginning */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="bg-[#FFFFFF] rounded-3xl p-12 h-96 flex items-center justify-center">
              <div className="text-center">
                <div className="text-8xl mb-4">💡</div>
                <p className="text-2xl font-black text-[#0F140A]">A Simple Idea</p>
              </div>
            </div>

            <div>
              <div className="inline-flex items-center gap-2 bg-[#FFEE3E] px-4 py-2 rounded-full mb-6">
                <Lightbulb className="h-5 w-5 text-[#FF4A5D]" />
                <span className="text-sm font-bold text-[#0F140A] uppercase">The Beginning</span>
              </div>
              
              <h2 className="text-5xl font-black text-[#0F140A] mb-6">
                It Started With a Problem
              </h2>
              
              <div className="space-y-4 text-[#0F140A] leading-relaxed font-medium text-lg">
                <p>
                  We loved fizzy drinks. The bubbles, the refreshment, the satisfaction of cracking open a cold can on a hot day. But we hated what came with it.
                </p>
                <p>
                  The sugar crashes. The artificial ingredients. The guilt. We knew there had to be a better way.
                </p>
                <p>
                  So we set out to create it. A soda that actually does something good for your body. A drink that tastes amazing AND supports your gut health.
                </p>
                <p className="text-xl font-black text-[#FF4A5D]">
                  That's when Bubblo was born. 🫧
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Our Mission */}
      <div className="py-20 bg-[#FF4A5D]">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full mb-6">
            <Target className="h-5 w-5 text-[#FF4A5D]" />
            <span className="text-sm font-bold text-[#0F140A] uppercase">Our Mission</span>
          </div>
          
          <h2 className="text-5xl font-black text-white mb-8">
            Making Wellness Delicious
          </h2>
          
          <p className="text-2xl text-white leading-relaxed font-medium max-w-3xl mx-auto">
            Our mission is simple: create the most delicious prebiotic sodas on the planet. 
            We believe wellness shouldn't taste like punishment. It should taste like joy, 
            celebration, and pure refreshment.
          </p>
        </div>
      </div>

      {/* Our Values */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4">
              What We Stand For
            </h2>
            <p className="text-xl text-[#0F140A] font-medium">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-[#FFFFFF] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="h-12 w-12 text-[#FF4A5D]" />
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3">Health First</h3>
              <p className="text-[#0F140A] font-medium leading-relaxed">
                Your gut health is our top priority. Every ingredient is chosen with care.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-[#FFEE3E] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-5xl">🌍</span>
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3">Sustainability</h3>
              <p className="text-[#0F140A] font-medium leading-relaxed">
                100% recyclable packaging and sustainable sourcing for a better planet.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-[#FF4A5D] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-5xl">✨</span>
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3">Transparency</h3>
              <p className="text-[#0F140A] font-medium leading-relaxed">
                We believe in honest labeling and clear communication about what's in your can.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-[#FFFFFF] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-12 w-12 text-[#0F140A]" />
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3">Community</h3>
              <p className="text-[#0F140A] font-medium leading-relaxed">
                We're building a movement of people who believe in better-for-you refreshment.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* The Science */}
      <div className="py-20 bg-[#FFFFFF]">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4">
              Science-Backed Goodness
            </h2>
            <p className="text-xl text-[#0F140A] font-medium">
              We partnered with nutritionists and gut health experts
            </p>
          </div>

          <div className="bg-white rounded-3xl p-12">
            <div className="space-y-6 text-[#0F140A] leading-relaxed font-medium text-lg">
              <p>
                Bubblo isn't just tasty—it's backed by science. We spent months working with 
                leading nutritionists and gut health researchers to create the perfect prebiotic formula.
              </p>
              <p>
                Our prebiotics are clinically proven to support the growth of beneficial gut bacteria, 
                which can improve digestion, boost immunity, and even support mental health.
              </p>
              <p>
                But we didn't stop there. We made sure every ingredient serves a purpose, 
                from the natural fruit extracts to the plant-based sweeteners.
              </p>
              <p className="text-2xl font-black text-[#FF4A5D]">
                The result? A soda that's as good for you as it is delicious. 🎯
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Join Us */}
      <div className="py-20 bg-[#fefefe]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-6">
            Join the Revolution
          </h2>
          <p className="text-2xl text-[#0F140A] mb-10 font-medium">
            Be part of the movement that's changing how we think about soda
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={link(`/category/${firstCategorySlug}`)}>
              <Button 
                size="lg"
                className="bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black text-xl px-12 py-8 shadow-2xl hover:shadow-3xl transition-all"
              >
                Shop Bubblo
                <ArrowRight className="ml-3 h-6 w-6" />
              </Button>
            </Link>
            
            <Link href={link('/why-bubblo')}>
              <Button 
                size="lg"
                variant="outline"
                className="bg-white text-[#0F140A] hover:bg-[#FFFFFF] border-2 border-[#0F140A] font-black text-xl px-12 py-8 shadow-2xl hover:shadow-3xl transition-all"
              >
                Learn More
              </Button>
            </Link>
          </div>

          <p className="text-[#0F140A] mt-8 font-bold text-lg">
            🫧 Refreshment that actually does good 🫧
          </p>
        </div>
      </div>
    </div>
  );
}

