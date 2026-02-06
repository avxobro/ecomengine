'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';

interface ProductWithImage extends Product {
  image_url?: string;
  images: string[];
  brand_name?: string;
}

import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

interface BubbloProductGridProps {
  products: ProductWithImage[];
  storeSlug: string;
  basePath?: string; // Optional - if not provided, uses storeSlug
  limit?: number; // Optional - limit number of products shown
}

function BubbloProductCard({ product, href }: { product: ProductWithImage; href: string }) {
  const [hoverImage, setHoverImage] = useState<string | null>(null);

  const handleMouseEnter = () => {
    if (product.images && product.images.length > 1) {
      // Try to find images that are NOT the main image
      const otherImages = product.images.filter(img => img !== product.image_url);

      // If we have other images, pick one randomly. 
      // If not (e.g. duplicate images in array), fall back to any image including main.
      const pool = otherImages.length > 0 ? otherImages : product.images;

      if (pool.length > 0) {
        const random = pool[Math.floor(Math.random() * pool.length)];
        setHoverImage(random);
      }
    }
  };

  const getSubtitle = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('orange')) return 'Tropical Rizz 🌴';
    if (n.includes('strawberry')) return 'Berry Boujee 🍓';
    if (n.includes('blue')) return 'Electric Vibe ⚡';
    if (n.includes('mango')) return 'Golden Hour ✨';
    if (n.includes('cola')) return 'Nostalgia Hit 🚀';
    return 'Pure Fizz ✨';
  };

  return (
    <Link
      href={href}
      className="group block bg-white rounded-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden flex flex-col h-full"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setHoverImage(null)}
    >
      {/* Product Image - Edge to Edge */}
      <div className="aspect-square bg-gray-100 overflow-hidden relative">
        {(hoverImage || product.image_url) ? (
          <img
            src={hoverImage || product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No Image
          </div>
        )}
      </div>

      {/* Product Info - Centered */}
      <div className="p-6 text-center bg-white flex flex-col flex-1 justify-between">
        <div>
          <h3 className="font-black text-xl text-[#0F140A] mb-1 bubblo-font uppercase tracking-wide min-h-[3.5rem] flex items-center justify-center leading-tight">
            {product.name}
          </h3>
          <p className="text-xs font-bold text-gray-400 mb-3 uppercase tracking-widest">{getSubtitle(product.name)}</p>
          <p className="text-3xl font-black text-[#FF4A5D] bubblo-heading">
            £{parseFloat(product.price.toString()).toFixed(2)}
          </p>
        </div>

        <div className="mt-6">
          <span className="bg-[#FF4A5D] text-white font-black uppercase text-sm sm:text-base px-6 py-3 rounded-full shadow-md group-hover:bg-[#0F140A] group-hover:shadow-lg transition-all inline-block w-full">
            Order Now
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function BubbloProductGrid({ products, storeSlug, basePath, limit }: BubbloProductGridProps) {
  // Helper to create links
  const link = (path: string) => {
    if (basePath !== undefined) {
      return path === '' ? (basePath || '/') : `${basePath}${path}`;
    }
    return `/${storeSlug}${path}`;
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-[#0F140A]">No products available at the moment</p>
      </div>
    );
  }

  const displayProducts = limit ? products.slice(0, limit) : products;

  return (
    <>
      {/* Mobile Carousel - Only visible on smallest screens */}
      <div className="block sm:hidden">
        <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
          <CarouselContent className="-ml-2">
            {displayProducts.map((product) => (
              <CarouselItem key={product.id} className="pl-2 basis-[85%]">
                <BubbloProductCard
                  product={product}
                  href={link(`/${product.slug}`)}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>

      {/* Desktop/Tablet Grid - Hidden on mobile */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {displayProducts.map((product) => (
          <BubbloProductCard
            key={product.id}
            product={product}
            href={link(`/${product.slug}`)}
          />
        ))}
      </div>
    </>
  );
}

