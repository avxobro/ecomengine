import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Link from 'next/link';
import { Sparkles, Heart, Leaf, Zap, CheckCircle, ArrowRight } from 'lucide-react';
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
    title: `Why Bubblo? - ${store.name}`,
    description: 'Discover the benefits of prebiotic sodas and why Bubblo is revolutionizing refreshment with gut-healthy ingredients.',
  };
}

export default async function WhyBubbloPage() {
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
      <div className="relative bg-[#E8E6FF] py-20 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-[#FFEE3E] px-6 py-3 rounded-full mb-6 shadow-lg">
            <Sparkles className="h-5 w-5 text-[#FF4A5D]" />
            <span className="text-sm font-bold text-[#0F140A] uppercase tracking-wide">The Science Behind Bubblo</span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-black text-[#0F140A] mb-6 leading-tight">
            Why Bubblo?
          </h1>
          
          <p className="text-2xl text-[#0F140A] font-medium leading-relaxed">
            We're not just another soda. We're a gut-healthy revolution in a can, 
            combining delicious taste with powerful prebiotic benefits.
          </p>
        </div>
        
        {/* Decorative wave at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z" fill="white"/>
          </svg>
        </div>
      </div>

      {/* The Problem Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-5xl font-black text-[#0F140A] mb-6">
                Traditional Sodas? 
                <span className="block text-[#FF4A5D]">Not So Sweet.</span>
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="bg-[#FF4A5D] text-white rounded-full p-2 mt-1">
                    <span className="text-xl">✕</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#0F140A] mb-1">High Sugar Content</h3>
                    <p className="text-[#0F140A] font-medium">Traditional sodas pack 35-40g of sugar per can, leading to crashes and health issues.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="bg-[#FF4A5D] text-white rounded-full p-2 mt-1">
                    <span className="text-xl">✕</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#0F140A] mb-1">Artificial Ingredients</h3>
                    <p className="text-[#0F140A] font-medium">Artificial colors, flavors, and preservatives your body doesn't need.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="bg-[#FF4A5D] text-white rounded-full p-2 mt-1">
                    <span className="text-xl">✕</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#0F140A] mb-1">Zero Nutritional Value</h3>
                    <p className="text-[#0F140A] font-medium">Empty calories with no benefits for your body or gut health.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#FF4A5D] rounded-3xl p-12 text-center shadow-2xl">
              <div className="text-8xl mb-6">😓</div>
              <p className="text-3xl font-black text-white">
                You deserve better than a sugar rush followed by a crash
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* The Solution Section */}
      <div className="py-20 bg-[#fefefe]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4">
              Enter Bubblo 🫧
            </h2>
            <p className="text-2xl text-[#0F140A] font-medium max-w-3xl mx-auto">
              The refreshing soda that actually does something good for your body
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-8 shadow-xl">
              <div className="bg-[#FFFFFF] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="h-10 w-10 text-[#FF4A5D]" />
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 text-center">Prebiotic Powered</h3>
              <p className="text-[#0F140A] text-center leading-relaxed font-medium">
                Each can contains prebiotics that feed the good bacteria in your gut, supporting digestive health and overall wellness.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-xl">
              <div className="bg-[#FF4A5D] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 text-center">Natural Sugar</h3>
              <p className="text-[#0F140A] text-center leading-relaxed font-medium">
                All the flavor, none of the guilt. Naturally sweetened for sustained energy without the crash.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-xl">
              <div className="bg-[#FFFFFF] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Leaf className="h-10 w-10 text-[#0F140A]" />
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 text-center">Real Ingredients</h3>
              <p className="text-[#0F140A] text-center leading-relaxed font-medium">
                Made with real fruit extracts and natural ingredients you can actually pronounce and feel good about.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* What Are Prebiotics Section */}
      <div className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4">
              What Are Prebiotics?
            </h2>
            <p className="text-xl text-[#0F140A] font-medium">
              Think of them as superfood for your gut bacteria
            </p>
          </div>

          <div className="bg-[#FFFFFF] rounded-3xl p-12 mb-12">
            <p className="text-2xl text-[#0F140A] leading-relaxed font-medium text-center">
              Prebiotics are special plant fibers that act as food for the good bacteria 
              in your gut. They help your gut microbiome thrive, which supports digestion, 
              immune function, and even your mood! 🌟
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-[#FFEE3E] rounded-2xl p-8">
              <h3 className="text-2xl font-black text-[#0F140A] mb-4 flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-[#0F140A]" />
                Benefits of Prebiotics
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <span className="text-[#FF4A5D] text-xl mt-1">•</span>
                  <span className="text-[#0F140A] font-medium">Improved digestion and gut health</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#FF4A5D] text-xl mt-1">•</span>
                  <span className="text-[#0F140A] font-medium">Enhanced immune system function</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#FF4A5D] text-xl mt-1">•</span>
                  <span className="text-[#0F140A] font-medium">Better nutrient absorption</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#FF4A5D] text-xl mt-1">•</span>
                  <span className="text-[#0F140A] font-medium">Potential mood and mental health benefits</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#FF4A5D] text-xl mt-1">•</span>
                  <span className="text-[#0F140A] font-medium">Support for healthy weight management</span>
                </li>
              </ul>
            </div>

            <div className="bg-[#FF4A5D] rounded-2xl p-8 text-white">
              <h3 className="text-2xl font-black mb-4 flex items-center gap-3">
                <Sparkles className="h-8 w-8" />
                Why Bubblo's Different
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <span className="text-[#FFEE3E] text-xl mt-1">•</span>
                  <span className="font-medium">Clinical-grade prebiotic formula</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#FFEE3E] text-xl mt-1">•</span>
                  <span className="font-medium">Delicious flavors you'll actually crave</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#FFEE3E] text-xl mt-1">•</span>
                  <span className="font-medium">No artificial sweeteners or colors</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#FFEE3E] text-xl mt-1">•</span>
                  <span className="font-medium">Vegan, gluten-free, and GMO-free</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#FFEE3E] text-xl mt-1">•</span>
                  <span className="font-medium">100% recyclable packaging</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Section */}
      <div className="py-20 bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-5xl font-black text-[#0F140A] mb-12 text-center">
            The Bubblo Difference
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-3xl overflow-hidden shadow-2xl">
              <thead className="bg-[#0F140A] text-white">
                <tr>
                  <th className="px-6 py-4 text-left font-black text-lg">Feature</th>
                  <th className="px-6 py-4 text-center font-black text-lg">
                    <div className="text-[#FFEE3E]">BUBBLO</div>
                  </th>
                  <th className="px-6 py-4 text-center font-black text-lg">Traditional Soda</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 font-bold text-[#0F140A]">Sugar Content</td>
                  <td className="px-6 py-4 text-center">
                    <span className="bg-[#FFEE3E] text-[#0F140A] px-4 py-2 rounded-full font-black">0g</span>
                  </td>
                  <td className="px-6 py-4 text-center text-[#FF4A5D] font-bold">35-40g</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-6 py-4 font-bold text-[#0F140A]">Prebiotics</td>
                  <td className="px-6 py-4 text-center text-3xl">✅</td>
                  <td className="px-6 py-4 text-center text-3xl">❌</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-[#0F140A]">Natural Ingredients</td>
                  <td className="px-6 py-4 text-center text-3xl">✅</td>
                  <td className="px-6 py-4 text-center text-3xl">❌</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="px-6 py-4 font-bold text-[#0F140A]">Gut Health Benefits</td>
                  <td className="px-6 py-4 text-center text-3xl">✅</td>
                  <td className="px-6 py-4 text-center text-3xl">❌</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-[#0F140A]">Vegan & Gluten-Free</td>
                  <td className="px-6 py-4 text-center text-3xl">✅</td>
                  <td className="px-6 py-4 text-center">Varies</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="py-20 bg-[#FF4A5D]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-5xl md:text-6xl font-black text-white mb-6">
            Ready to Make the Switch?
          </h2>
          <p className="text-2xl text-white mb-10 font-medium">
            Join thousands who've discovered a better way to enjoy soda
          </p>
          
          <Link href={link(`/category/${firstCategorySlug}`)}>
            <Button 
              size="lg"
              className="bg-[#FFEE3E] text-[#0F140A] hover:bg-white font-black text-xl px-12 py-8 shadow-2xl hover:shadow-3xl transition-all"
            >
              Shop Bubblo Now
              <ArrowRight className="ml-3 h-6 w-6" />
            </Button>
          </Link>

          <p className="text-white mt-8 font-medium">
            Free UK shipping on orders over £25
          </p>
        </div>
      </div>
    </div>
  );
}

