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
      toast.error('❌ Cannot add item. Please remove subscription items from your cart first.');
      return;
    }

    await removeFromWishlist(item.product_id);
    toast.success('✅ Added to cart!');
  };

  if (items.length === 0) {
    return (
      <div className="bg-[#1a1f14] rounded-[56px] border border-white/5 p-16 md:p-24 text-center shadow-3xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-12 text-9xl opacity-[0.02] italic font-black select-none group-hover:scale-110 transition-transform duration-1000">EMPTY</div>
        <Heart className="h-24 w-24 text-[#FF4A5D] mx-auto mb-10 opacity-20" />
        <h2 className="text-4xl font-black text-white mb-6 uppercase italic bubblo-heading">Silence in the Ranks</h2>
        <p className="text-xl text-white/40 font-bold italic uppercase tracking-tighter mb-12">Capture the items you love for future deployment. 🫧</p>
        <Link href={`/${storeSlug}`}>
          <button className="bg-white text-black hover:bg-[#93D1FD] px-16 py-6 rounded-full font-black uppercase italic shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-4 mx-auto group">
            Commence Shopping
            <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" />
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
      {items.map((item) => (
        <div key={item.id} className="group bg-[#1a1f14] rounded-[48px] border border-white/5 overflow-hidden transition-all duration-500 hover:border-white/20 hover:-translate-y-3 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] flex flex-col">
          {/* Product Image */}
          <Link href={`/${storeSlug}/${item.slug}`} className="block aspect-[4/5] bg-[#0F140A] relative overflow-hidden">
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/5 text-8xl">
                🫧
              </div>
            )}
            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
          </Link>

          {/* Product Info */}
          <div className="p-10 flex-1 flex flex-col justify-between">
            <div>
              <Link href={`/${storeSlug}/${item.slug}`}>
                <h3 className="text-2xl font-black text-white mb-3 uppercase italic bubblo-heading group-hover:text-[#93D1FD] transition-colors line-clamp-2">
                  {item.name}
                </h3>
              </Link>
              <p className="text-3xl font-black text-[#FF4A5D] bubblo-heading mb-8">
                £{parseFloat(item.price.toString()).toFixed(2)}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={() => handleMoveToCart(item)}
                disabled={loading}
                className="flex-1 h-16 bg-white text-black hover:bg-[#93D1FD] font-black uppercase italic rounded-2xl transition-all flex items-center justify-center gap-3 active:scale-95 shadow-xl"
              >
                <ShoppingCart className="h-5 w-5" />
                Deploy
              </button>

              <button
                onClick={() => removeFromWishlist(item.product_id)}
                disabled={loading}
                className="w-16 h-16 bg-black text-white/30 hover:text-white hover:bg-[#FF4A5D] font-black rounded-2xl border border-white/5 transition-all flex items-center justify-center active:scale-95"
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
