'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface ProductRecommendation {
  id: string;
  name: string;
  slug: string;
  price: number;
  image_url: string | null;
}

interface CheckoutCrossSellProps {
  storeSlug: string;
}

export default function CheckoutCrossSell({ storeSlug }: CheckoutCrossSellProps) {
  const { items, addItem } = useCart();
  const [recommendation, setRecommendation] = useState<ProductRecommendation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecommendation = async () => {
      try {
        const excludeIds = items.map(item => item.product_id).join(',');
        // Fetch just 1 product for the special offer
        const response = await fetch(`/api/storefront/recommendations?store=${storeSlug}&exclude=${excludeIds}&limit=1`);
        if (response.ok) {
          const data = await response.json();
          if (data.products && data.products.length > 0) {
            setRecommendation(data.products[0]);
          }
        }
      } catch (error) {
        console.error('Failed to load cross-sell', error);
      } finally {
        setLoading(false);
      }
    };

    if (items.length > 0) {
      fetchRecommendation();
    }
  }, [items, storeSlug]);

  if (loading || !recommendation) return null;

  const handleAdd = () => {
    if (!recommendation) return;
    addItem({
      product_id: recommendation.id,
      name: recommendation.name,
      slug: recommendation.slug,
      price: typeof recommendation.price === 'string' ? parseFloat(recommendation.price) : recommendation.price,
      image_url: recommendation.image_url || undefined,
    });
    // Clear recommendation after adding so we don't show it again (or show another one if we re-fetch)
    setRecommendation(null);
  };

  return (
    <Card className="mb-4 border-2 border-[#FF4A5D] bg-[#FFF5F6] shadow-sm overflow-hidden py-0 gap-0">
      <CardHeader className="bg-[#FF4A5D] p-3">
        <CardTitle className="flex items-center gap-2 text-white font-black uppercase text-sm">
          <Sparkles className="h-4 w-4" />
          One-Time Offer
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex gap-3">
          <div className="w-16 h-16 bg-white rounded border border-gray-200 flex-shrink-0 overflow-hidden">
            {recommendation.image_url ? (
              <img
                src={recommendation.image_url}
                alt={recommendation.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                No img
              </div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-[#0F140A] line-clamp-1">{recommendation.name}</h4>
            <div className="flex items-center justify-between mt-1">
              <p className="text-sm font-bold text-[#FF4A5D]">
                Add for £{parseFloat(recommendation.price.toString()).toFixed(2)}
              </p>
              <Button
                size="sm"
                onClick={handleAdd}
                className="h-7 bg-[#0F140A] hover:bg-[#FF4A5D] text-white text-xs font-bold px-3 transition-colors"
              >
                Add +
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
