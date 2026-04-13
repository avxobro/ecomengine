'use client';

import { useWishlist } from '@/lib/wishlist-context';
import Link from 'next/link';
import { Trash2, ShoppingCart, Heart, ArrowRight } from 'lucide-react';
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
      toast.error('Cannot add item. Please remove subscription items from your cart first.');
      return;
    }

    await removeFromWishlist(item.product_id);
    toast.success('Added to cart!');
  };

  if (items.length === 0) {
    return (
      <div className="bg-[#F0F2F5] rounded-[56px] border border-gray-200 p-16 md:p-24 text-center shadow-lg relative overflow-hidden group">
        <Heart className="h-24 w-24 text-[#0066CC] mx-auto mb-10 opacity-20" />
        <h2 className="text-4xl font-black text-[#1a1a2e] mb-6 uppercase fonzo-heading">Your Wishlist Is Empty</h2>
        <p className="text-xl text-gray-500 font-bold uppercase tracking-tighter mb-12">Save items you love for later.</p>
        <Link href={`/${storeSlug}`}>
          <button className="bg-[#0066CC] text-white hover:bg-[#004999] px-16 py-6 rounded-full font-black uppercase shadow-lg transition-all active:scale-95 flex items-center justify-center gap-4 mx-auto group">
            Start Shopping
            <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" />
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
      {items.map((item) => (
        <div key={item.id} className="group bg-white rounded-[48px] border border-gray-200 overflow-hidden transition-all duration-500 hover:border-[#0066CC]/30 hover:-translate-y-3 hover:shadow-xl flex flex-col">
          {/* Product Image */}
          <Link href={`/${storeSlug}/${item.slug}`} className="block aspect-[4/5] bg-[#F0F2F5] relative overflow-hidden">
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-200 text-8xl">
                &bull;
              </div>
            )}
          </Link>

          {/* Product Info */}
          <div className="p-10 flex-1 flex flex-col justify-between">
            <div>
              <Link href={`/${storeSlug}/${item.slug}`}>
                <h3 className="text-2xl font-black text-[#1a1a2e] mb-3 uppercase fonzo-heading group-hover:text-[#0066CC] transition-colors line-clamp-2">
                  {item.name}
                </h3>
              </Link>
              <p className="text-3xl font-black text-[#0066CC] fonzo-heading mb-8">
                {"\u00A3"}{parseFloat(item.price.toString()).toFixed(2)}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={() => handleMoveToCart(item)}
                disabled={loading}
                className="flex-1 h-16 bg-[#0066CC] text-white hover:bg-[#004999] font-black uppercase rounded-2xl transition-all flex items-center justify-center gap-3 active:scale-95 shadow-md"
              >
                <ShoppingCart className="h-5 w-5" />
                Add to Cart
              </button>

              <button
                onClick={() => removeFromWishlist(item.product_id)}
                disabled={loading}
                className="w-16 h-16 bg-[#F0F2F5] text-gray-400 hover:text-white hover:bg-red-600 font-black rounded-2xl border border-gray-200 transition-all flex items-center justify-center active:scale-95"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
