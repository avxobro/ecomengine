import { Store } from '@/lib/types';
import HeroV2 from '@/components/storefront/bubblo/HeroV2';
import BubbloProductGrid from '@/components/storefront/bubblo/ProductGrid';
import StructuredData from '@/components/storefront/bubblo/StructuredData';
import { Leaf, Star, Droplet, Recycle } from 'lucide-react';

interface BubbloHomeProps {
  store: Store;
  products: any[];
  basePath?: string;
  firstCategorySlug?: string;
  activeDiscount?: {
    id: string;
    code: string;
    type: string;
    value: number;
  } | null;
}

export default function BubbloHome({ store, products, basePath = '', firstCategorySlug = 'drinks', activeDiscount }: BubbloHomeProps) {
  // Helper to create links
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;
  return (
    <div>
      <StructuredData />
      {/* Hero Section */}
      <HeroV2 store={store} basePath={basePath} firstCategorySlug={firstCategorySlug} activeDiscount={activeDiscount} />

      {/* Products Section */}
      <div className="bg-[#FFF7E5] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-16 text-center">
            <h2 className="text-6xl md:text-7xl font-black text-[#0F140A] mb-4 bubblo-heading">Refreshment, Upgraded</h2>
          </div>

          <BubbloProductGrid products={products} storeSlug={store.slug} basePath={basePath} limit={5} />
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-[#FF4A5D] py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-black text-[#FFFFFF] mb-4">Your Cravings Just Met Their Match</h2>
            <p className="text-[#FFFFFF] text-xl font-medium">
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
              <div className="bg-[#93D1FD] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">✨</span>
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 text-center">Natural Sugar</h3>
              <p className="text-[#0F140A] text-center leading-relaxed font-medium">
                Delicious taste without the sugar crash - naturally sweetened for guilt-free refreshment all day long
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-xl hover:scale-105 transition-transform">
              <div className="bg-[#FFFFFF] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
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
      {/* CTA Section */}
      <div className="relative py-64 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src="/images/hero/happypeople.png"
            alt="Happy people enjoying Bubblo"
            className="w-full h-full object-cover"
          />
          {/* Faint Dark Overlay */}
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-5xl md:text-6xl font-black text-white mb-6 drop-shadow-lg">
            Science-Backed Soda for a Happier Gut
          </h2>
          <p className="text-xl md:text-2xl text-white mb-8 font-medium drop-shadow-md">
            Deliciously Good for Your Gut" or "Soda, Reimagined for Your Gut.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={link(`/category/${firstCategorySlug}`)}
              className="bg-[#FF4A5D] text-white hover:bg-[#93D1FD] hover:text-[#0F140A] px-10 py-5 rounded-full font-black text-lg shadow-2xl hover:shadow-3xl transition-all inline-flex items-center justify-center gap-2"
            >
              Shop Flavours
              <span className="text-2xl">→</span>
            </a>
            <a
              href={link('/why-bubblo')}
              className="bg-white text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white px-10 py-5 rounded-full font-black text-lg shadow-2xl hover:shadow-3xl transition-all inline-flex items-center justify-center"
            >
              Learn More
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

