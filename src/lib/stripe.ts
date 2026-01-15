import Stripe from 'stripe';

// Lazy initialization - only creates Stripe instance when first used
let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is not set');
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-11-17.clover',
      typescript: true,
    });
  }
  return _stripe;
}

// Export as getter for backward compatibility
export const stripe = {
  get checkout() { return getStripe().checkout; },
  get customers() { return getStripe().customers; },
  get subscriptions() { return getStripe().subscriptions; },
  get prices() { return getStripe().prices; },
  get products() { return getStripe().products; },
  get paymentIntents() { return getStripe().paymentIntents; },
  get refunds() { return getStripe().refunds; },
  get invoices() { return getStripe().invoices; },
  get webhooks() { return getStripe().webhooks; },
} as unknown as Stripe;

// Helper function to format amount for Stripe (convert to pence/cents)
export function formatAmountForStripe(amount: number, currency: string = 'gbp'): number {
  const numberFormat = new Intl.NumberFormat(['en-GB'], {
    style: 'currency',
    currency: currency,
    currencyDisplay: 'symbol',
  });
  const parts = numberFormat.formatToParts(amount);
  let zeroDecimalCurrency = true;
  for (const part of parts) {
    if (part.type === 'decimal') {
      zeroDecimalCurrency = false;
    }
  }
  return zeroDecimalCurrency ? Math.round(amount) : Math.round(amount * 100);
}

// Helper function to format amount from Stripe (convert from pence/cents)
export function formatAmountFromStripe(amount: number, currency: string = 'gbp'): number {
  const numberFormat = new Intl.NumberFormat(['en-GB'], {
    style: 'currency',
    currency: currency,
    currencyDisplay: 'symbol',
  });
  const parts = numberFormat.formatToParts(amount);
  let zeroDecimalCurrency = true;
  for (const part of parts) {
    if (part.type === 'decimal') {
      zeroDecimalCurrency = false;
    }
  }
  return zeroDecimalCurrency ? amount : amount / 100;
}
