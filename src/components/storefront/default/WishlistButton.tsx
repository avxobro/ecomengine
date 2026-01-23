'use client';

import { Heart } from 'lucide-react';
import { useWishlist } from '@/lib/wishlist-context';
import { Button } from '@/components/ui/button';

interface WishlistButtonProps {
  productId: string;
  variant?: 'default' | 'icon-only';
  className?: string;
}

export default function WishlistButton({ 
  productId, 
  variant = 'default',
  className = '' 
}: WishlistButtonProps) {
  const { isInWishlist, toggleWishlist, loading } = useWishlist();
  const inWishlist = isInWishlist(productId);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(productId);
  };

  if (variant === 'icon-only') {
    return (
      <button
        onClick={handleClick}
        disabled={loading}
        className={`group cursor-pointer ${className}`}
        title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart 
          className={`h-5 w-5 transition-all ${
            inWishlist 
              ? 'fill-red-500 text-red-500' 
              : 'text-gray-400 group-hover:text-red-500 group-hover:scale-110'
          }`}
        />
      </button>
    );
  }

  return (
    <Button
      onClick={handleClick}
      disabled={loading}
      variant="outline"
      className={className}
    >
      <Heart 
        className={`h-4 w-4 mr-2 ${
          inWishlist ? 'fill-red-500 text-red-500' : ''
        }`}
      />
      {inWishlist ? 'Saved' : 'Save'}
    </Button>
  );
}

