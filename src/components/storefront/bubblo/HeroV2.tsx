'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Store } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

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
    '/images/hero/bubblo-drink-in-water.jpeg',
  ];

  // Auto-rotate images every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [images.length]);

  // Helper to create links
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <div className="relative bg-[#8BD2FC] w-full overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[100vh] lg:min-h-[80vh]">
        {/* LEFT - Image Carousel */}
        <div className="relative h-[50vh] lg:h-full overflow-hidden order-1 lg:order-1">
          {images.map((src, index) => (
            <img
              key={src}
              src={src}
              alt="Bubblo Prebiotic Sodas"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                index === currentImageIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
        </div>

        {/* RIGHT - Content */}
        <div className="flex items-center justify-center lg:justify-start order-2 lg:order-2 py-8 sm:py-12 lg:py-16">
          <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 text-center lg:text-left">
            {/* Giant Headline - Responsive Text */}
            <h1 className="font-black text-[#0F140A] leading-[0.85] tracking-tight bubblo-heading mb-6 sm:mb-8 lg:mb-10">
              {/* Mobile: Stack all words */}
              <span className="block text-5xl sm:hidden">
                <span className="block">Refreshment</span>
                <span className="block">That</span>
                <span className="block">Actually</span>
                <span className="block">Does Good</span>
              </span>
              
              {/* Small screens: Two lines */}
              <span className="hidden sm:block lg:hidden text-5xl md:text-6xl">
                <span className="block">Refreshment That</span>
                <span className="block">Actually Does Good</span>
              </span>
              
              {/* Large screens: One line */}
              <span className="hidden lg:block text-6xl xl:text-7xl 2xl:text-8xl">
                Refreshment That Actually Does Good
              </span>
            </h1>

            {/* Promo Code */}
            {activeDiscount && (
              <div className="mb-6 sm:mb-8 lg:mb-10">
                <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-black text-[#0F140A] bubblo-font">
                  USE CODE{' '}
                  <span className="bg-[#FFEE3E] px-2 sm:px-3 py-1 rounded-lg text-[#FF4A5D] inline-block">
                    '{activeDiscount.code}'
                  </span>{' '}
                  for{' '}
                  <span className="text-[#FF4A5D]">
                    {activeDiscount.type === 'percentage' ? `${activeDiscount.value}%` : `£${activeDiscount.value}`}
                  </span>{' '}
                  off
                </p>
              </div>
            )}

            {/* CTA Button */}
            <Link href={link(`/category/${firstCategorySlug}`)}>
              <Button 
                size="lg"
                className="bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black text-lg sm:text-xl lg:text-2xl px-6 sm:px-8 lg:px-12 py-4 sm:py-6 lg:py-8 shadow-2xl hover:shadow-3xl transition-all rounded-full w-full sm:w-auto"
              >
                Shop Now
                <ArrowRight className="ml-2 sm:ml-3 h-5 sm:h-6 lg:h-8 w-5 sm:w-6 lg:w-8" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

