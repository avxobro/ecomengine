import { Store } from '@/lib/types';
import HeroV2 from '@/components/storefront/bubblo/HeroV2';
import BubbloProductGrid from '@/components/storefront/bubblo/ProductGrid';
import StructuredData from '@/components/storefront/bubblo/StructuredData';

interface BubbloHomeProps {
  store: Store;
  products: any[];
  basePath?: string;
  firstCategorySlug?: string;
}

export default function BubbloHome({ store, products, basePath = '', firstCategorySlug = 'drinks' }: BubbloHomeProps) {
  // Helper to create links
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;
  return (
    <div>
      <StructuredData />
      {/* Hero Section */}
      <HeroV2 store={store} basePath={basePath} firstCategorySlug={firstCategorySlug} />

      {/* Trust Badges */}
      <div className="bg-[#FFEE3E] py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div className="flex flex-col items-center text-center">
              <div className="bg-[#8BD2FC] w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <span className="text-4xl">🌱</span>
              </div>
              <span className="text-[#0F140A] font-black text-lg bubblo-font">Vegan Friendly</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="bg-[#FF4A5D] w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <span className="text-4xl">⭐</span>
              </div>
              <span className="text-[#0F140A] font-black text-lg bubblo-font">Zero Sugar</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <span className="text-4xl">🫧</span>
              </div>
              <span className="text-[#0F140A] font-black text-lg bubblo-font">Prebiotic Power</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="bg-[#8BD2FC] w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <span className="text-4xl">♻️</span>
              </div>
              <span className="text-[#0F140A] font-black text-lg bubblo-font">100% Recyclable</span>
            </div>
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div className="bg-[#0F140A] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16 text-center">
            <h2 className="text-6xl md:text-7xl font-black text-white mb-4 bubblo-heading">Our Flavours</h2>
          </div>

          <BubbloProductGrid products={products} storeSlug={store.slug} basePath={basePath} limit={4} />
        </div>
      </div>

      {/* Features Section with alternating backgrounds */}
      <div className="bg-[#8BD2FC] py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4">Why Bubblo?</h2>
            <p className="text-[#0F140A] text-xl font-medium">
              More than just a drink - it's a gut-healthy lifestyle
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-8 shadow-xl hover:scale-105 transition-transform">
              <div className="bg-[#FF4A5D] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">🫧</span>
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 text-center">Prebiotic Power</h3>
              <p className="text-[#0F140A] text-center leading-relaxed font-medium">
                Every can is packed with prebiotics to support your gut health naturally and keep your microbiome thriving
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-xl hover:scale-105 transition-transform">
              <div className="bg-[#FFEE3E] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">✨</span>
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 text-center">Zero Sugar</h3>
              <p className="text-[#0F140A] text-center leading-relaxed font-medium">
                Delicious taste without the sugar crash - naturally sweetened for guilt-free refreshment all day long
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-xl hover:scale-105 transition-transform">
              <div className="bg-[#8BD2FC] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">🌈</span>
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 text-center">Real Ingredients</h3>
              <p className="text-[#0F140A] text-center leading-relaxed font-medium">
                Made with real fruit extracts and natural ingredients for authentic, vibrant flavors you can feel good about
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-[#FF4A5D] py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-5xl md:text-6xl font-black text-white mb-6">
            Join the Bubblo Revolution
          </h2>
          <p className="text-xl md:text-2xl text-white mb-8 font-medium">
            Thousands are already loving their daily dose of gut-healthy refreshment
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href={link(`/category/${firstCategorySlug}`)}
              className="bg-[#FFEE3E] text-[#0F140A] hover:bg-white px-10 py-5 rounded-full font-black text-lg shadow-2xl hover:shadow-3xl transition-all inline-flex items-center justify-center gap-2"
            >
              Shop Now
              <span className="text-2xl">→</span>
            </a>
            <a 
              href={link('/why-bubblo')}
              className="bg-[#0F140A] text-white hover:bg-white hover:text-[#0F140A] px-10 py-5 rounded-full font-black text-lg shadow-2xl hover:shadow-3xl transition-all inline-flex items-center justify-center"
            >
              Learn More
            </a>
          </div>
        </div>
      </div>

      {/* Social Proof / Testimonials */}
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4">What People Are Saying</h2>
            <p className="text-[#0F140A] text-xl font-medium">
              Real reviews from real Bubblo lovers
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-[#FFEE3E] rounded-3xl p-8 shadow-lg">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-[#FF4A5D] text-2xl">★</span>
                ))}
              </div>
              <p className="text-[#0F140A] mb-6 text-lg font-medium leading-relaxed">
                "Finally, a soda that tastes amazing AND is good for you! The strawberry is my absolute favorite."
              </p>
              <p className="text-[#0F140A] font-black">Sarah M.</p>
            </div>

            <div className="bg-[#8BD2FC] rounded-3xl p-8 shadow-lg">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-[#FF4A5D] text-2xl">★</span>
                ))}
              </div>
              <p className="text-[#0F140A] mb-6 text-lg font-medium leading-relaxed">
                "I've ditched traditional sodas completely. Bubblo gives me the fizz I crave with zero guilt."
              </p>
              <p className="text-[#0F140A] font-black">James T.</p>
            </div>

            <div className="bg-[#FF4A5D] rounded-3xl p-8 shadow-lg">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-white text-2xl">★</span>
                ))}
              </div>
              <p className="text-white mb-6 text-lg font-medium leading-relaxed">
                "My gut health has improved so much since I started drinking Bubblo daily. Plus it's delicious!"
              </p>
              <p className="text-white font-black">Emma K.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

