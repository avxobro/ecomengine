'use client';

import { useWishlist } from '@/lib/wishlist-context';
import Link from 'next/link';
import { Trash2, ShoppingCart, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/cart-context';
import { toast } from 'sonner';

interface WishlistClientProps {
  storeSlug: string;
}

export default function WishlistClient({ storeSlug }: WishlistClientProps) {
  const { items, removeFromWishlist, loading } = useWishlist();
  const { addItem } = useCart();

  const handleMoveToCart = async (item: any) => {
    const success = addItem({
      product_id: item.product_id,
      name: item.name,
      slug: item.slug,
      price: parseFloat(item.price),
      image_url: item.image_url,
      isSubscription: false, // Wishlist items are always one-time purchase
    }, 1);
    
    if (!success) {
      toast.error('❌ Cannot add item. Please remove subscription items from your cart first.');
      return;
    }
    
    await removeFromWishlist(item.product_id);
    toast.success('✅ Added to cart!');
  };

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-xl border-4 border-[#FFEE3E] p-12 text-center">
        <Heart className="h-20 w-20 text-[#FF4A5D] mx-auto mb-6" />
        <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Your Wishlist is Empty</h2>
        <p className="text-lg font-bold text-[#0F140A] mb-8">Save items you love for later! 💚</p>
        <Link href={`/${storeSlug}`}>
          <Button className="bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase py-6 px-8 text-lg">
            Start Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {items.map((item) => (
        <div key={item.id} className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300 border-4 border-[#FFFFFF]">
          {/* Product Image */}
          <Link href={`/${storeSlug}/${item.slug}`} className="block">
            <div className="aspect-square bg-[#FFEE3E] overflow-hidden">
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#0F140A] text-6xl">
                  🫧
                </div>
              )}
            </div>
          </Link>

          {/* Product Info */}
          <div className="p-6 bg-white">
            <Link href={`/${storeSlug}/${item.slug}`}>
              <h3 className="font-black text-[#0F140A] mb-2 line-clamp-2 hover:text-[#FF4A5D] transition-colors uppercase bubblo-heading">
                {item.name}
              </h3>
            </Link>
            
            <p className="text-2xl font-black text-[#FF4A5D] mb-4 bubblo-heading">
              £{parseFloat(item.price.toString()).toFixed(2)}
            </p>

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                onClick={() => handleMoveToCart(item)}
                disabled={loading}
                className="flex-1 bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase"
                size="sm"
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add to Cart
              </Button>
              
              <Button
                onClick={() => removeFromWishlist(item.product_id)}
                disabled={loading}
                className="bg-[#FFEE3E] hover:bg-[#FF4A5D] text-[#0F140A] hover:text-white font-black"
                size="sm"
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

