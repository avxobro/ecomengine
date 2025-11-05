import Link from 'next/link';
import { Product } from '@/lib/types';

interface ProductWithImage extends Product {
  image_url?: string;
  brand_name?: string;
}

interface ProductGridProps {
  products: ProductWithImage[];
  storeSlug: string;
}

export default function ProductGrid({ products, storeSlug }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No products available at the moment</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((product) => (
        <Link
          key={product.id}
          href={`/${storeSlug}/${product.slug}`}
          className="group bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden"
        >
          {/* Product Image */}
          <div className="aspect-square bg-gray-100 overflow-hidden">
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

          {/* Product Info */}
          <div className="p-4">
            {product.brand_name && (
              <p className="text-xs text-gray-500 mb-1">{product.brand_name}</p>
            )}
            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
              {product.name}
            </h3>
            {product.description && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {product.description.replace(/<[^>]*>/g, '')}
              </p>
            )}
            <div className="flex items-center justify-between">
              <p className="text-xl font-bold text-gray-900">
                £{parseFloat(product.price.toString()).toFixed(2)}
              </p>
              <span className="text-sm text-blue-600 font-medium group-hover:underline">
                View Details →
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

