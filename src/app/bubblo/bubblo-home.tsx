'use client';

import { Store } from '@/lib/types';
import HeroV2 from '@/components/storefront/bubblo/HeroV2';
import BubbloProductGrid from '@/components/storefront/bubblo/ProductGrid';
import StructuredData from '@/components/storefront/bubblo/StructuredData';
import { Leaf, Star, Droplet, Recycle, Sparkles, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import Link from 'next/link';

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
    <div className="overflow-x-hidden bg-[#000000] text-white">
      <StructuredData />

      {/* Hero Section */}
      <HeroV2 store={store} basePath={basePath} firstCategorySlug={firstCategorySlug} activeDiscount={activeDiscount} />

      {/* Products Section */}
      <div className="bg-[#000000] py-24 md:py-40 relative overflow-hidden">
        {/* Decorative Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[10%] right-[5%] w-[40%] h-[40%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="mb-20 md:mb-32 text-center">
            <span className="text-[#FF4A5D] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Our Collection</span>
            <h2 className="text-5xl sm:text-7xl md:text-8xl font-black text-white mb-6 bubblo-heading leading-none uppercase italic">Refreshment,<br /><span className="text-[#93D1FD]">Upgraded</span></h2>
            <div className="w-24 h-2 bg-[#FF4A5D] mx-auto rounded-full"></div>
          </div>

          <BubbloProductGrid products={products} storeSlug={store.slug} basePath={basePath} limit={12} />
        </div>
      </div>

      {/* Features Section - Premium Triple Cards */}
      <div className="bg-[#000000] py-24 md:py-40 overflow-hidden relative border-t border-white/5">
        {/* Background Glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none z-0">
          <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-24 md:mb-32">
            <h2 className="text-4xl sm:text-6xl md:text-8xl font-black text-white mb-8 bubblo-heading leading-tight uppercase">
              Your Cravings Just<br />Met Their <span className="text-[#93D1FD]">Match</span>
            </h2>
            <p className="text-white/40 text-xl sm:text-2xl font-black tracking-widest uppercase italic max-w-2xl mx-auto">
              More than just a drink — it's a gut-healthy revolution
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Feature 1 */}
            <div className="group relative bg-[#1a1f14] border border-white/5 rounded-[48px] p-12 transition-all duration-500 hover:border-[#FF4A5D]/30 hover:-translate-y-3">
              <div className="bg-[#000000] w-20 h-20 rounded-3xl flex items-center justify-center mb-10 shadow-2xl group-hover:scale-110 transition-transform">
                <ShieldCheck className="h-10 w-10 text-[#FF4A5D]" />
              </div>
              <h3 className="text-3xl font-black text-white mb-6 uppercase bubblo-heading">Prebiotic Power</h3>
              <p className="text-white/50 text-lg leading-relaxed font-bold">
                Every can is packed with plant-based prebiotics to support your gut health naturally and keep your microbiome thriving.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group relative bg-[#1a1f14] border border-white/5 rounded-[48px] p-12 transition-all duration-500 hover:border-[#93D1FD]/30 hover:-translate-y-3">
              <div className="bg-[#000000] w-20 h-20 rounded-3xl flex items-center justify-center mb-10 shadow-2xl group-hover:scale-110 transition-transform">
                <Sparkles className="h-10 w-10 text-[#93D1FD]" />
              </div>
              <h3 className="text-3xl font-black text-white mb-6 uppercase bubblo-heading">Natural Goodness</h3>
              <p className="text-white/50 text-lg leading-relaxed font-bold">
                Delicious taste without the sugar crash. Naturally sweetened with real fruit extracts for guilt-free refreshment all day.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group relative bg-[#1a1f14] border border-white/5 rounded-[48px] p-12 transition-all duration-500 hover:border-white/20 hover:-translate-y-3">
              <div className="bg-[#000000] w-20 h-20 rounded-3xl flex items-center justify-center mb-10 shadow-2xl group-hover:scale-110 transition-transform">
                <Heart className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-3xl font-black text-white mb-6 uppercase bubblo-heading">Real Ingredients</h3>
              <p className="text-white/50 text-lg leading-relaxed font-bold">
                No artificial nasties. We use only authentic, vibrant flavors you can feel good about. Science-backed, soul-satisfying.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Immersive CTA Section */}
      <div className="relative py-48 md:py-72 overflow-hidden border-t border-white/5">
        {/* Background Image with Fixed Effect */}
        <div className="absolute inset-0">
          <img
            src="/images/hero/happypeople.png"
            alt="Happy people enjoying Bubblo"
            className="w-full h-full object-cover scale-110 transition-transform duration-[10000ms] group-hover:scale-100"
          />
          {/* Deep Dark Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/80"></div>
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className="mb-8 flex justify-center">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 px-8 py-3 rounded-full flex items-center gap-3">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-ping"></div>
              <span className="text-white font-black text-xs uppercase tracking-[0.3em]">Join the Movement</span>
            </div>
          </div>

          <h2 className="text-5xl sm:text-7xl md:text-8xl font-black text-white mb-10 bubblo-heading leading-none uppercase italic">
            Science-Backed Soda<br />For A <span className="text-[#FF4A5D]">Happier Gut</span>
          </h2>

          <p className="text-xl sm:text-2xl md:text-3xl text-white/80 mb-12 font-black italic tracking-tight uppercase max-w-3xl mx-auto">
            "Deliciously Good for Your Gut — Soda, Reimagined."
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Link
              href={link(`/category/${firstCategorySlug}`)}
              className="bg-[#FF4A5D] text-white hover:bg-[#93D1FD] hover:text-[#000000] px-16 py-7 rounded-[40px] font-black text-2xl shadow-[0_20px_60px_-15px_rgba(255,74,93,0.6)] transition-all flex items-center justify-center gap-4 group active:scale-95 w-full sm:w-auto"
            >
              SHOP FLAVOURS
              <ArrowRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" strokeWidth={3} />
            </Link>

            <Link
              href={link('/why-bubblo')}
              className="bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white hover:text-black px-12 py-7 rounded-[40px] font-black text-2xl transition-all w-full sm:w-auto active:scale-95"
            >
              OUR STORY
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
