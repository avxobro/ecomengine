'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Store } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';

interface HeroProps {
  store: Store;
  basePath?: string;
  firstCategorySlug?: string;
  activeDiscount?: {
    id: string;
    code: string;
    type: string;
    value: number;
  } | null;
}

export default function HeroV2({ store, basePath = '', firstCategorySlug = 'drinks', activeDiscount }: HeroProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const images = [
    '/images/hero/bubblo-drinks-on-shelf.jpeg',
    '/images/hero/happypeople2.png',
    '/images/hero/bubblo-drink-in-water.jpeg',
    '/images/hero/Cola 4.jpg',
    '/images/hero/Blue raspberry 4.jpg',
    '/images/hero/1-45.jpg',
  ];

  // Auto-rotate images every 4 seconds for a smoother feel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [images.length]);

  // Helper to create links
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <div className="relative bg-[#000000] w-full overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[100vh] lg:min-h-[90vh]">
        {/* LEFT - Image Carousel */}
        <div className="relative h-[45vh] sm:h-[50vh] lg:h-full overflow-hidden order-1 lg:order-1 lg:border-r border-white/5 pt-28 lg:pt-0">
          {images.map((src, index) => (
            <img
              key={src}
              src={src}
              alt="Bubblo Prebiotic Sodas"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1500 ease-in-out ${index === currentImageIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
                }`}
            />
          ))}
          {/* Subtle overlay on images for consistency */}
          <div className="absolute inset-0 bg-black/20"></div>

          {/* Floating Badge on Image */}
          <div className="absolute top-8 left-8 z-20">
            <div className="bg-[#FF4A5D] text-white px-6 py-2 rounded-full font-black text-sm uppercase tracking-widest shadow-[0_0_30px_rgba(255,74,93,0.5)] flex items-center gap-2">
              <Sparkles className="h-4 w-4 animate-pulse" />
              Prebiotic Revolution
            </div>
          </div>
        </div>

        {/* RIGHT - Content Area */}
        <div className="relative flex items-start lg:items-center justify-center lg:justify-start order-2 lg:order-2 pt-16 pb-12 lg:pt-56 lg:pb-24 bg-[#000000]">
          {/* Decorative Glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] pointer-events-none overflow-hidden opacity-30 select-none">
            <div className="absolute top-[20%] right-[10%] w-96 h-96 bg-[#FF4A5D]/20 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-[20%] left-[10%] w-96 h-96 bg-[#93D1FD]/20 rounded-full blur-[100px]"></div>
          </div>

          <div className="relative z-10 w-full px-4 sm:px-8 md:px-12 lg:px-16 xl:px-24 text-center lg:text-left">
            <div className="mb-6">
              <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-xs sm:text-sm">
                Bubbles With Benefits
              </span>
            </div>

            {/* Giant Headline */}
            <h1 className="font-black text-white leading-[0.9] tracking-tighter bubblo-heading mb-8">
              <span className="block text-4xl sm:text-6xl md:text-7xl lg:text-7xl xl:text-8xl 2xl:text-9xl uppercase italic">
                Finally, a Soda<br />
                <span className="text-[#93D1FD]">That Loves</span><br />
                You Back
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-white/60 font-medium mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed italic border-l-4 border-[#FF4A5D] pl-6">
              Infused with plant-based prebiotics and just a hint of sugar, Bubblo gives you all the fizz you crave with the digestive support you need.
            </p>

            {/* Feature Badges - Dark Glassmorphism */}
            <div className="mb-12 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <div className="bg-white/5 backdrop-blur-md border border-white/10 px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 group hover:border-[#FF4A5D]/50 transition-all">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-white font-black text-xs uppercase tracking-widest">Vegan Friendly</span>
              </div>
              <div className="bg-white/5 backdrop-blur-md border border-white/10 px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 group hover:border-[#93D1FD]/50 transition-all">
                <div className="w-2 h-2 bg-[#93D1FD] rounded-full animate-pulse"></div>
                <span className="text-white font-black text-xs uppercase tracking-widest">Prebiotic Power</span>
              </div>
              <div className="bg-white/5 backdrop-blur-md border border-white/10 px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 group hover:border-white/40 transition-all">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <span className="text-white font-black text-xs uppercase tracking-widest">Low Sugar</span>
              </div>
            </div>

            {/* CTA Button */}
            <Link href={link(`/category/${firstCategorySlug}`)} className="inline-block group">
              <button
                className="bg-[#FF4A5D] text-white hover:bg-[#93D1FD] hover:text-[#000000] font-black text-xl lg:text-3xl px-12 lg:px-16 py-6 lg:py-8 shadow-[0_20px_50px_-15px_rgba(255,74,93,0.5)] hover:shadow-[0_20px_50px_-15px_rgba(147,209,253,0.5)] transition-all rounded-[32px] w-full sm:w-auto overflow-hidden relative"
              >
                <div className="flex items-center justify-center gap-4 relative z-10 transition-transform group-hover:scale-105">
                  SHOP FLAVOURS
                  <ArrowRight className="h-6 w-6 lg:h-10 lg:w-10 stroke-[3] group-hover:translate-x-2 transition-transform" />
                </div>
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
