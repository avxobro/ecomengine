'use client';

import { useEffect, useRef } from 'react';
import { useCart } from '@/lib/cart-context';

/**
 * Client component that clears the cart when the order confirmation page loads
 * This ensures the cart is cleared after a successful order
 */
export default function ClearCartOnMount() {
  const { clearCart } = useCart();
  const hasCleared = useRef(false);

  useEffect(() => {
    // Clear cart when component mounts (order confirmed)
    // Use ref to prevent infinite loops if clearCart isn't stable or if parent re-renders
    if (!hasCleared.current) {
      clearCart();
      hasCleared.current = true;
    }
  }, [clearCart]);

  return null; // This component doesn't render anything
}

