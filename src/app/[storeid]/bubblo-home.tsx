import { Store } from '@/lib/types';
import Hero from '@/components/storefront/bubblo/Hero';
import ProductGrid from '@/components/storefront/ProductGrid';

interface BubbloHomeProps {
  store: Store;
  products: any[];
}

export default function BubbloHome({ store, products }: BubbloHomeProps) {
  return (
    <div className="bg-gray-50">
      {/* Hero Section */}
      <Hero store={store} />

      {/* Products Section */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="mb-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-3">Our Collection</h2>
          <p className="text-gray-600 text-lg">Discover your new favorite drink</p>
        </div>

        <ProductGrid products={products} storeSlug={store.slug} />
      </div>

      {/* Features Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🫧</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Prebiotic Power</h3>
              <p className="text-gray-600">
                Every can is packed with prebiotics to support your gut health naturally
              </p>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-br from-[#EC4899] to-[#F97316] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">✨</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Zero Sugar</h3>
              <p className="text-gray-600">
                Delicious taste without the sugar - sweetened naturally
              </p>
            </div>

            <div className="text-center">
              <div className="bg-gradient-to-br from-[#F97316] to-[#FBBF24] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🌈</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Real Fruit</h3>
              <p className="text-gray-600">
                Made with real fruit extracts for authentic, vibrant flavors
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

