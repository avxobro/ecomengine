/**
 * Shipping Configuration
 * 
 * Simple hardcoded shipping rates - easy to update in one place
 */

export const SHIPPING_CONFIG = {
  // Minimum basket value for free shipping
  FREE_SHIPPING_THRESHOLD: 40,
  
  // Shipping rates (ex VAT)
  STANDARD_RATE: 4.00,
  NEXT_DAY_RATE: 5.00,
  
  // Delivery estimates (business days)
  STANDARD_MIN_DAYS: 3,
  STANDARD_MAX_DAYS: 5,
  NEXT_DAY_MIN_DAYS: 1,
  NEXT_DAY_MAX_DAYS: 1,
};

/**
 * Calculate shipping cost based on basket subtotal
 */
export function calculateShippingCost(
  subtotal: number, 
  shippingMethod: 'standard' | 'next_day' = 'standard'
): number {
  // Free shipping if over threshold
  if (subtotal >= SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  
  return shippingMethod === 'next_day' 
    ? SHIPPING_CONFIG.NEXT_DAY_RATE 
    : SHIPPING_CONFIG.STANDARD_RATE;
}

/**
 * Check if order qualifies for free shipping
 */
export function qualifiesForFreeShipping(subtotal: number): boolean {
  return subtotal >= SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD;
}

/**
 * Get amount needed for free shipping
 */
export function amountToFreeShipping(subtotal: number): number {
  if (subtotal >= SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  return SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD - subtotal;
}
