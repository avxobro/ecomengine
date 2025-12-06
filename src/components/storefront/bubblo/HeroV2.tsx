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
}

export default function HeroV2({ store, basePath = '', firstCategorySlug = 'drinks' }: HeroProps) {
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
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-[#0F140A] mb-6 sm:mb-8 leading-[0.95] tracking-tight bubblo-heading">
              Refreshment That
              <span className="block">Actually Does Good</span>
            </h1>

            {/* Promo Code */}
            <div className="mb-8 sm:mb-10">
              <p className="text-xl sm:text-2xl md:text-3xl font-black text-[#0F140A] mb-2 bubblo-font">
                USE CODE
              </p>
              <div className="inline-block bg-[#FFEE3E] px-6 sm:px-8 py-3 sm:py-4 rounded-2xl shadow-xl">
                <p className="text-3xl sm:text-4xl md:text-5xl font-black text-[#FF4A5D] tracking-wider bubblo-heading">
                  'GIMME'
                </p>
              </div>
            </div>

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

