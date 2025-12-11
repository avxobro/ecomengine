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
    <div className="relative bg-[#8BD2FC] overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[600px] lg:min-h-[700px]">
        {/* LEFT - Image Carousel */}
        <div className="relative h-[400px] lg:h-auto overflow-hidden">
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
        <div className="flex items-center justify-center px-6 sm:px-8 md:px-12 lg:px-16 py-12 sm:py-16 lg:py-24">
          <div className="max-w-xl w-full">
            {/* Giant Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-8xl font-black text-[#0F140A] mb-6 sm:mb-8 leading-[0.95] tracking-tight bubblo-heading">
              <span className="block sm:inline">Refreshment</span>{' '}
              <span className="block sm:inline">That</span>{' '}
              <span className="block lg:inline">Actually Does Good</span>
            </h1>

            {/* Promo Code */}
            {activeDiscount && (
              <div className="mb-8 sm:mb-10">
                <p className="text-lg sm:text-xl md:text-2xl font-black text-[#0F140A] mb-2 bubblo-font">
                  USE CODE <span className="bg-[#FFEE3E] px-3 py-1 rounded-lg text-[#FF4A5D]">'{activeDiscount.code}'</span> for{' '}
                  <span className="text-[#FF4A5D]">
                    {activeDiscount.type === 'percentage' ? `${activeDiscount.value}%` : `£${activeDiscount.value}`}
                  </span> off
                </p>
              </div>
            )}

            {/* CTA Button */}
            <Link href={link(`/category/${firstCategorySlug}`)}>
              <Button 
                size="lg"
                className="bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black text-xl sm:text-2xl px-8 sm:px-12 py-6 sm:py-8 shadow-2xl hover:shadow-3xl transition-all rounded-full w-full sm:w-auto"
              >
                Shop Now
                <ArrowRight className="ml-2 sm:ml-3 h-6 sm:h-8 w-6 sm:w-8" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

