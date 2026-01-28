'use client';

import { createContext, useContext, useState, useEffect, useRef, ReactNode, useCallback } from 'react';

export interface CartItem {
  product_id: string;
  product_variant_id?: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  image_url?: string;
  brand_name?: string;
  variant_sku?: string;
  variant_options?: string;
  isSubscription?: boolean; // Track if this is a subscription item
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  totalAmount: number;
  isOpen: boolean;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => boolean; // Returns true if successful, false if validation failed
  removeItem: (product_id: string, product_variant_id?: string) => void;
  updateQuantity: (product_id: string, quantity: number, product_variant_id?: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children, storeSlug }: { children: ReactNode; storeSlug: string }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Use a ref to access current items synchronously
  const itemsRef = useRef<CartItem[]>([]);

  // Keep ref in sync with state
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Load cart from localStorage on mount (only after hydration)
  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem(`cart-${storeSlug}`);
    if (stored) {
      try {
        const parsedItems = JSON.parse(stored);
        setItems(parsedItems);
        itemsRef.current = parsedItems;
      } catch (e) {
        console.error('Failed to parse cart:', e);
      }
    }
  }, [storeSlug]);

  // Save cart to localStorage whenever it changes (only after mounted)
  useEffect(() => {
    if (mounted) {
      localStorage.setItem(`cart-${storeSlug}`, JSON.stringify(items));
    }
  }, [items, storeSlug, mounted]);

  // Memoize functions to prevent infinite loops in consumers
  const addItem = useCallback((item: Omit<CartItem, 'quantity'>, quantity: number = 1): boolean => {
    const newItemIsSubscription = item.isSubscription ?? false;
    const currentItems = itemsRef.current;

    // Check if cart already has items of different type
    if (currentItems.length > 0) {
      const existingItemIsSubscription = currentItems[0].isSubscription ?? false;
      if (existingItemIsSubscription !== newItemIsSubscription) {
        // Cannot mix subscription and one-time items
        return false;
      }
    }

    setItems(current => {
      // Match by product_id AND variant_id (if present)
      // Items match if:
      // - Same product_id AND
      // - Both have variant_id and they match, OR both don't have variant_id
      const existingIndex = current.findIndex(i => {
        if (i.product_id !== item.product_id) return false;
        // Both have variant_id - must match exactly
        if (i.product_variant_id && item.product_variant_id) {
          return i.product_variant_id === item.product_variant_id;
        }
        // Both don't have variant_id - they match
        if (!i.product_variant_id && !item.product_variant_id) {
          return true;
        }
        // One has variant_id, one doesn't - they're different items
        return false;
      });

      if (existingIndex > -1) {
        // Update quantity if item already exists
        const updated = [...current];
        updated[existingIndex].quantity += quantity;
        return updated;
      }

      // Add new item
      return [...current, { ...item, quantity }];
    });
    setIsOpen(true); // Auto-open cart when item added
    return true;
  }, []); // itemsRef is stable (ref), setItems is stable

  const removeItem = useCallback((product_id: string, product_variant_id?: string) => {
    setItems(current => current.filter(i => {
      // Keep items that don't match the product_id
      if (i.product_id !== product_id) return true;

      // If variant_id is provided, only remove items with matching variant_id
      if (product_variant_id) {
        return i.product_variant_id !== product_variant_id;
      }

      // If no variant_id provided, only remove items without variant_id
      return !!i.product_variant_id;
    }));
  }, []);

  const updateQuantity = useCallback((product_id: string, quantity: number, product_variant_id?: string) => {
    if (quantity <= 0) {
      removeItem(product_id, product_variant_id);
      return;
    }

    setItems(current =>
      current.map(i => {
        // Must match product_id
        if (i.product_id !== product_id) return i;

        // If variant_id is provided, match by variant_id
        if (product_variant_id) {
          return i.product_variant_id === product_variant_id ? { ...i, quantity } : i;
        }

        // If no variant_id provided, only update items without variant_id
        return !i.product_variant_id ? { ...i, quantity } : i;
      })
    );
  }, [removeItem]);

  const clearCart = useCallback(() => {
    setItems([]);
    setIsOpen(false); // Close cart when clearing
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{
      items,
      itemCount,
      totalAmount,
      isOpen,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      openCart,
      closeCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}

