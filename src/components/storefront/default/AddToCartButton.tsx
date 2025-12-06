'use client';

import { useState } from 'react';
import { useCart } from '@/lib/cart-context';
import { Button } from '@/components/ui/button';
import { Plus, Minus, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';

interface AddToCartButtonProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    image_url?: string;
    brand_name?: string;
  };
  availableQuantity: number;
  className?: string;
}

export default function AddToCartButton({ product, availableQuantity, className = '' }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const handleAddToCart = () => {
    setAdding(true);
    const success = addItem({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      image_url: product.image_url,
      brand_name: product.brand_name,
      isSubscription: false, // Regular add to cart is always one-time purchase
    }, quantity);
    
    if (!success) {
      toast.error('❌ Cannot add item. Please remove subscription items from your cart first.');
      setAdding(false);
      return;
    }
    
    toast.success('✅ Added to cart!');
    
    // Reset and show feedback
    setTimeout(() => {
      setAdding(false);
      setQuantity(1);
    }, 500);
  };

  if (availableQuantity === 0) {
    return (
      <Button disabled className="w-full" size="lg">
        Out of Stock
      </Button>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Quantity Selector */}
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">Quantity</label>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
          >
            <Minus className="h-4 w-4" />
          </Button>
          
          <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setQuantity(Math.min(availableQuantity, quantity + 1))}
            disabled={quantity >= availableQuantity}
          >
            <Plus className="h-4 w-4" />
          </Button>
          
          <span className="text-sm text-gray-500 ml-2">
            ({availableQuantity} available)
          </span>
        </div>
      </div>

      {/* Add to Cart Button */}
      <Button
        onClick={handleAddToCart}
        className="w-full bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black text-white"
        size="lg"
        disabled={adding}
      >
        {adding ? (
          <>
            <ShoppingCart className="h-5 w-5 mr-2 animate-bounce" />
            Added to Cart!
          </>
        ) : (
          <>
            <ShoppingCart className="h-5 w-5 mr-2" />
            Add to Cart
          </>
        )}
      </Button>
    </div>
  );
}

