// VAT calculation utilities for the ecommerce platform
// Handles VAT calculations, formatting, and business logic

export interface VATCalculation {
  subtotal: number;
  vatAmount: number;
  vatRate: number;
  total: number;
  isVatRegistered: boolean;
}

export interface VATBreakdown {
  itemsSubtotal: number;
  itemsVat: number;
  shippingSubtotal: number;
  shippingVat: number;
  totalSubtotal: number;
  totalVat: number;
  grandTotal: number;
  vatRate: number;
  isVatRegistered: boolean;
}

export interface OrderItem {
  price: number;
  quantity: number;
}

/**
 * Calculate VAT for a given amount
 */
export function calculateVAT(amount: number, vatRate: number): VATCalculation {
  const subtotal = amount;
  const vatAmount = vatRate > 0 ? Math.round(amount * vatRate * 100) / 100 : 0;
  const total = subtotal + vatAmount;
  
  return {
    subtotal,
    vatAmount,
    vatRate,
    total,
    isVatRegistered: vatRate > 0,
  };
}

/**
 * Calculate VAT breakdown for an entire order
 */
export function calculateOrderVAT(
  items: OrderItem[],
  shippingCost: number,
  vatRate: number
): VATBreakdown {
  // Calculate items subtotal
  const itemsSubtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Calculate VAT amounts
  const itemsVat = vatRate > 0 ? Math.round(itemsSubtotal * vatRate * 100) / 100 : 0;
  const shippingVat = vatRate > 0 ? Math.round(shippingCost * vatRate * 100) / 100 : 0;
  
  // Calculate totals
  const totalSubtotal = itemsSubtotal + shippingCost;
  const totalVat = itemsVat + shippingVat;
  const grandTotal = totalSubtotal + totalVat;
  
  return {
    itemsSubtotal,
    itemsVat,
    shippingSubtotal: shippingCost,
    shippingVat,
    totalSubtotal,
    totalVat,
    grandTotal,
    vatRate,
    isVatRegistered: vatRate > 0,
  };
}

/**
 * Format VAT rate as percentage string
 */
export function formatVATRate(vatRate: number): string {
  return `${(vatRate * 100).toFixed(1)}%`;
}

/**
 * Format currency with proper VAT labeling
 */
export function formatVATAmount(amount: number, includeLabel: boolean = true): string {
  const formatted = `£${amount.toFixed(2)}`;
  return includeLabel ? `${formatted} VAT` : formatted;
}

/**
 * Get VAT rate from environment or default
 */
export function getDefaultVATRate(): number {
  const envRate = process.env.DEFAULT_VAT_RATE;
  if (envRate) {
    const rate = parseFloat(envRate);
    return isNaN(rate) ? 0 : rate;
  }
  return 0; // Default to 0% if not set
}

/**
 * Validate VAT rate (must be between 0 and 1)
 */
export function isValidVATRate(rate: number): boolean {
  return typeof rate === 'number' && rate >= 0 && rate <= 1 && !isNaN(rate);
}

/**
 * Convert percentage to decimal rate (20% -> 0.2)
 */
export function percentageToRate(percentage: number): number {
  return percentage / 100;
}

/**
 * Convert decimal rate to percentage (0.2 -> 20)
 */
export function rateToPercentage(rate: number): number {
  return rate * 100;
}

/**
 * Calculate reverse VAT (extract VAT from VAT-inclusive amount)
 */
export function calculateReverseVAT(vatInclusiveAmount: number, vatRate: number): VATCalculation {
  if (vatRate <= 0) {
    return {
      subtotal: vatInclusiveAmount,
      vatAmount: 0,
      vatRate,
      total: vatInclusiveAmount,
      isVatRegistered: false,
    };
  }
  
  const subtotal = Math.round((vatInclusiveAmount / (1 + vatRate)) * 100) / 100;
  const vatAmount = Math.round((vatInclusiveAmount - subtotal) * 100) / 100;
  
  return {
    subtotal,
    vatAmount,
    vatRate,
    total: vatInclusiveAmount,
    isVatRegistered: true,
  };
}

/**
 * UK VAT rate constants
 */
export const UK_VAT_RATES = {
  STANDARD: 0.20, // 20%
  REDUCED: 0.05,  // 5%
  ZERO: 0.00,     // 0%
} as const;

/**
 * Check if amount requires VAT registration threshold consideration
 * UK VAT registration threshold is £85,000 annually
 */
export function isAboveVATThreshold(annualTurnover: number): boolean {
  return annualTurnover >= 85000;
}