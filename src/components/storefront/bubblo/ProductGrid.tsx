'use client';

import Link from 'next/link';
import { Product } from '@/lib/types';

interface ProductWithImage extends Product {
  image_url?: string;
  brand_name?: string;
}

interface BubbloProductGridProps {
  products: ProductWithImage[];
  storeSlug: string;
  basePath?: string; // Optional - if not provided, uses storeSlug
  limit?: number; // Optional - limit number of products shown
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {displayProducts.map((product) => (
        <Link
          key={product.id}
          href={link(`/${product.slug}`)}
          className="group block bg-white rounded-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden"
        >
          {/* Product Image - Edge to Edge */}
          <div className="aspect-square bg-gray-100 overflow-hidden relative">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                No Image
              </div>
            )}
          </div>

          {/* Product Info - Centered, No Brand/Description */}
          <div className="p-6 text-center bg-white">
            <h3 className="font-black text-xl text-[#0F140A] mb-3 bubblo-font uppercase tracking-wide">
              {product.name}
            </h3>
            <p className="text-3xl font-black text-[#FF4A5D] bubblo-heading">
              £{parseFloat(product.price.toString()).toFixed(2)}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

