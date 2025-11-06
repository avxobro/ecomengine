'use client';

import { useWishlist } from '@/lib/wishlist-context';
import Link from 'next/link';
import { Trash2, ShoppingCart, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/cart-context';

interface WishlistClientProps {
  storeSlug: string;
}

export default function WishlistClient({ storeSlug }: WishlistClientProps) {
  const { items, removeFromWishlist, loading } = useWishlist();
  const { addItem } = useCart();

  const handleMoveToCart = async (item: any) => {
    addItem({
      product_id: item.product_id,
      name: item.name,
      slug: item.slug,
      price: parseFloat(item.price),
      image_url: item.image_url,
    }, 1);
    await removeFromWishlist(item.product_id);
  };

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Your Wishlist is Empty</h2>
        <p className="text-gray-600 mb-6">Save items you love for later!</p>
        <Link href={`/${storeSlug}`}>
          <Button className="bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black">
            Start Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {items.map((item) => (
        <div key={item.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
          {/* Product Image */}
          <Link href={`/${storeSlug}/${item.slug}`} className="block">
            <div className="aspect-square bg-gray-100 overflow-hidden">
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  No Image
                </div>
              )}
            </div>
          </Link>

          {/* Product Info */}
          <div className="p-4">
            <Link href={`/${storeSlug}/${item.slug}`}>
              <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition-colors">
                {item.name}
              </h3>
            </Link>
            
            <p className="text-xl font-bold text-gray-900 mb-4">
              £{parseFloat(item.price.toString()).toFixed(2)}
            </p>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                onClick={() => handleMoveToCart(item)}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black"
                size="sm"
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add to Cart
              </Button>
              
              <Button
                onClick={() => removeFromWishlist(item.product_id)}
                disabled={loading}
                variant="outline"
                size="sm"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

