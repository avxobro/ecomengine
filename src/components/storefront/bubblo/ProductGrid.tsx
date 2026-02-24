'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { ShoppingBag, Star, Sparkles, ArrowRight } from 'lucide-react';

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
      const otherImages = product.images.filter(img => img !== product.image_url);
      const pool = otherImages.length > 0 ? otherImages : product.images;
      if (pool.length > 0) {
        setHoverImage(pool[Math.floor(Math.random() * pool.length)]);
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
    return 'Pure Fizz 🫧';
  };

  return (
    <Link
      href={href}
      className="group block relative bg-[#1a1f14] rounded-[40px] border border-white/5 overflow-hidden transition-all duration-500 hover:border-white/20 hover:-translate-y-3 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] h-full flex flex-col"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setHoverImage(null)}
    >
      {/* Product Image Area */}
      <div className="aspect-[4/5] bg-[#0F140A] overflow-hidden relative">
        {(hoverImage || product.image_url) ? (
          <img
            src={hoverImage || product.image_url}
            alt={product.name}
            className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/10 text-6xl">
            🫧
          </div>
        )}

        {/* Floating Badges */}
        <div className="absolute top-4 left-4 z-10">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 rounded-full text-[10px] font-black text-white uppercase tracking-widest">
            Live Healthier
          </div>
        </div>

        {/* Action Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#000000] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div className="bg-white text-black font-black py-4 rounded-2xl flex items-center justify-center gap-2 shadow-2xl uppercase tracking-tighter text-sm">
            Quick Shop
            <ShoppingBag className="h-4 w-4" strokeWidth={3} />
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-8 text-center flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-black text-2xl text-white mb-2 bubblo-heading uppercase italic group-hover:text-[#93D1FD] transition-colors leading-tight line-clamp-2">
            {product.name}
          </h3>
          <p className="text-xs font-black text-[#93D1FD] mb-4 uppercase tracking-[0.2em] opacity-60">{getSubtitle(product.name)}</p>
          <div className="h-px w-10 bg-white/10 mx-auto mb-4"></div>
          <p className="text-4xl font-black text-[#93D1FD] bubblo-heading">
            £{parseFloat(product.price.toString()).toFixed(2)}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default function BubbloProductGrid({ products, storeSlug, basePath, limit }: BubbloProductGridProps) {
  const link = (path: string) => {
    if (basePath !== undefined) {
      return path === '' ? (basePath || '/') : `${basePath}${path}`;
    }
    return `/${storeSlug}${path}`;
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-24 bg-[#1a1f14] rounded-[48px] border border-white/5">
        <Sparkles className="h-12 w-12 text-white/10 mx-auto mb-6" />
        <p className="text-white/40 font-black uppercase tracking-widest italic">Restocking the magic...</p>
      </div>
    );
  }

  const displayProducts = limit ? products.slice(0, limit) : products;

  return (
    <div className="relative">
      {/* Mobile Carousel */}
      <div className="block sm:hidden">
        <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
          <CarouselContent className="-ml-4">
            {displayProducts.map((product) => (
              <CarouselItem key={product.id} className="pl-4 basis-[85%]">
                <BubbloProductCard
                  product={product}
                  href={link(`/${product.slug}`)}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>

      {/* Desktop/Tablet Grid */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-5 gap-8">
        {displayProducts.map((product) => (
          <BubbloProductCard
            key={product.id}
            product={product}
            href={link(`/${product.slug}`)}
          />
        ))}
      </div>
    </div>
  );
}
