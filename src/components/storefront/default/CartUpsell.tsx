'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

interface ProductRecommendation {
  id: string;
  name: string;
  slug: string;
  price: number;
  image_url: string | null;
}

interface CartUpsellProps {
  storeSlug: string;
}

export default function CartUpsell({ storeSlug }: CartUpsellProps) {
  const { items, addItem } = useCart();
  const [recommendations, setRecommendations] = useState<ProductRecommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const excludeIds = items.map(item => item.product_id).join(',');
        const response = await fetch(`/api/storefront/recommendations?store=${storeSlug}&exclude=${excludeIds}&limit=2`);
        if (response.ok) {
          const data = await response.json();
          setRecommendations(data.products);
        }
      } catch (error) {
        console.error('Failed to load upsells', error);
      } finally {
        setLoading(false);
      }
    };

    if (items.length > 0) {
      fetchRecommendations();
    }
  }, [items, storeSlug]);

  if (loading || recommendations.length === 0) return null;

  const handleAdd = (product: ProductRecommendation) => {
    addItem({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
      image_url: product.image_url || undefined,
    });
  };

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <h3 className="text-sm font-bold text-gray-900 mb-3">You might also like</h3>
      <div className="space-y-3">
        {recommendations.map((product) => (
          <div key={product.id} className="flex gap-3 bg-white border border-gray-100 p-2 rounded-lg">
            <div className="w-16 h-16 bg-gray-100 rounded flex-shrink-0 overflow-hidden">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                  No img
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <Link href={`/${storeSlug}/${product.slug}`} className="hover:underline">
                <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
              </Link>
              <p className="text-sm font-bold text-gray-900">£{parseFloat(product.price.toString()).toFixed(2)}</p>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={() => handleAdd(product)}
              className="h-8 w-8 p-0 rounded-full border-gray-300 hover:border-gray-400 hover:bg-gray-50 flex-shrink-0 self-center"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
