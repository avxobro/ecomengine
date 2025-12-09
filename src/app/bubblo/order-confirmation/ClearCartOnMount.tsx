'use client';

import { useEffect } from 'react';
import { useCart } from '@/lib/cart-context';

/**
 * Client component that clears the cart when the order confirmation page loads
 * This ensures the cart is cleared after a successful order
 */
export default function ClearCartOnMount() {
  const { clearCart } = useCart();

  useEffect(() => {
    // Clear cart when component mounts (order confirmed)
    clearCart();
  }, [clearCart]);

  return null; // This component doesn't render anything
}

