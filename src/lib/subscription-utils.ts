/**
 * Subscription Period Utilities
 * 
 * Helper functions to determine and work with subscription periods
 */

import Stripe from 'stripe';
import { stripe } from './stripe';
import type { Subscription as LocalSubscription } from './types';

export type SubscriptionPeriod = {
  interval: 'day' | 'week' | 'month' | 'year';
  intervalCount: number;
  intervalDays: number;
  displayText: string;
};

/**
 * Extract subscription period information from a Stripe subscription
 */
export function getSubscriptionPeriod(subscription: Stripe.Subscription): SubscriptionPeriod {
  // Get the first subscription item (assuming single item subscriptions)
  const subscriptionItem = subscription.items.data[0];
  
  if (!subscriptionItem?.price?.recurring) {
    throw new Error('Subscription does not have recurring pricing information');
  }

  const { interval, interval_count } = subscriptionItem.price.recurring;
  
  // Calculate total days for the interval
  let intervalDays: number;
  
  switch (interval) {
    case 'day':
      intervalDays = interval_count;
      break;
    case 'week':
      intervalDays = interval_count * 7;
      break;
    case 'month':
      intervalDays = interval_count * 30; // Approximate
      break;
    case 'year':
      intervalDays = interval_count * 365; // Approximate
      break;
    default:
      throw new Error(`Unsupported interval: ${interval}`);
  }

  // Create display text
  let displayText: string;
  if (interval === 'day' && interval_count === 1) {
    displayText = 'Daily';
  } else if (interval === 'day') {
    displayText = `Every ${interval_count} days`;
  } else if (interval === 'week' && interval_count === 1) {
    displayText = 'Weekly';
  } else if (interval === 'week') {
    displayText = `Every ${interval_count} weeks`;
  } else if (interval === 'month' && interval_count === 1) {
    displayText = 'Monthly';
  } else if (interval === 'month') {
    displayText = `Every ${interval_count} months`;
  } else if (interval === 'year' && interval_count === 1) {
    displayText = 'Yearly';
  } else {
    displayText = `Every ${interval_count} ${interval}s`;
  }

  return {
    interval,
    intervalCount: interval_count,
    intervalDays,
    displayText,
  };
}

/**
 * Get subscription period from metadata (if stored there)
 */
export function getSubscriptionPeriodFromMetadata(subscription: Stripe.Subscription): number | null {
  const intervalDays = subscription.metadata?.interval_days;
  return intervalDays ? parseInt(intervalDays, 10) : null;
}

/**
 * Get subscription period from price metadata
 */
export function getSubscriptionPeriodFromPrice(subscription: Stripe.Subscription): number | null {
  const subscriptionItem = subscription.items.data[0];
  const intervalDays = subscriptionItem?.price?.metadata?.interval_days;
  return intervalDays ? parseInt(intervalDays, 10) : null;
}

/**
 * Determine if subscription is every 15 days
 */
export function isEvery15Days(subscription: Stripe.Subscription): boolean {
  const period = getSubscriptionPeriod(subscription);
  return period.intervalDays === 15;
}

/**
 * Determine if subscription is every 30 days
 */
export function isEvery30Days(subscription: Stripe.Subscription): boolean {
  const period = getSubscriptionPeriod(subscription);
  return period.intervalDays === 30;
}

/**
 * Get all subscription periods for a customer
 */
export async function getCustomerSubscriptionPeriods(customerId: string): Promise<SubscriptionPeriod[]> {
  const subscriptions = await stripe.subscriptions.list({
    customer: customerId,
    status: 'active',
    expand: ['data.items.data.price'],
  });

  return subscriptions.data.map(subscription => getSubscriptionPeriod(subscription));
}

/**
 * Format subscription period for display
 */
export function formatSubscriptionPeriod(subscription: Stripe.Subscription): string {
  try {
    const period = getSubscriptionPeriod(subscription);
    return period.displayText;
  } catch (error) {
    // Fallback to metadata if available
    const metadataDays = getSubscriptionPeriodFromMetadata(subscription);
    if (metadataDays) {
      return `Every ${metadataDays} days`;
    }
    
    return 'Unknown period';
  }
}

/**
 * Calculate next billing date
 */
export function getNextBillingDate(subscription: Stripe.Subscription): Date {
  return new Date((subscription as any).current_period_end * 1000);
}

/**
 * Calculate days until next billing
 */
export function getDaysUntilNextBilling(subscription: Stripe.Subscription): number {
  const nextBilling = getNextBillingDate(subscription);
  const now = new Date();
  const diffTime = nextBilling.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Get subscription frequency options for UI
 */
export const SUBSCRIPTION_FREQUENCY_OPTIONS = [
  { value: 15, label: 'Every 15 days', intervalDays: 15 },
  { value: 30, label: 'Every 30 days', intervalDays: 30 },
  { value: 60, label: 'Every 2 months', intervalDays: 60 },
  { value: 90, label: 'Every 3 months', intervalDays: 90 },
] as const;

/**
 * Get available pack sizes for a specific store
 * Based on the project spec:
 * - Bubblo: 4-pack & 12-pack
 * - Fonzo: 6-pack, 18-pack, 24-pack
 */
export function getStorePackSizes(storeSlug: string): number[] {
  switch (storeSlug.toLowerCase()) {
    case 'bubblo':
      return [4, 12];
    case 'fonzo':
      return [6, 18, 24];
    default:
      // Default pack sizes if store is unknown
      return [4, 6, 12, 18, 24];
  }
}

/**
 * Check if a pack size is valid for a store
 */
export function isValidPackSizeForStore(storeSlug: string, packSize: number): boolean {
  const validSizes = getStorePackSizes(storeSlug);
  return validSizes.includes(packSize);
}

/**
 * Alias for isValidPackSizeForStore for backward compatibility
 */
export const isValidPackSize = isValidPackSizeForStore;

/**
 * Get the default pack size for a store
 */
export function getDefaultPackSizeForStore(storeSlug: string): number {
  const sizes = getStorePackSizes(storeSlug);
  return sizes[0]; // Return the first (smallest) pack size as default
}

/**
 * Convert Stripe subscription to local subscription format
 */
export function mapStripeToLocalSubscription(
  stripeSubscription: Stripe.Subscription,
  localData: Partial<LocalSubscription>
): LocalSubscription {
  return {
    id: localData.id || '',
    store_id: localData.store_id || '',
    customer_id: localData.customer_id || '',
    subscription_plan_id: localData.subscription_plan_id || '',
    stripe_subscription_id: stripeSubscription.id,
    stripe_customer_id: stripeSubscription.customer as string,
    status: mapStripeStatusToLocal(stripeSubscription.status),
    quantity: stripeSubscription.items.data[0]?.quantity || 1,
    current_period_start: new Date((stripeSubscription as any).current_period_start * 1000),
    current_period_end: new Date((stripeSubscription as any).current_period_end * 1000),
    cancel_at_period_end: (stripeSubscription as any).cancel_at_period_end || false,
    cancelled_at: (stripeSubscription as any).canceled_at ? new Date((stripeSubscription as any).canceled_at * 1000) : undefined,
    shipping_address: localData.shipping_address,
    created_at: localData.created_at || new Date((stripeSubscription as any).created * 1000),
    updated_at: localData.updated_at || new Date(),
  };
}

/**
 * Map Stripe status to local status
 */
function mapStripeStatusToLocal(stripeStatus: Stripe.Subscription.Status): LocalSubscription['status'] {
  const statusMap: Record<Stripe.Subscription.Status, LocalSubscription['status']> = {
    active: 'active',
    past_due: 'past_due',
    canceled: 'cancelled',
    unpaid: 'unpaid',
    trialing: 'trialing',
    incomplete: 'active', // Treat as active
    incomplete_expired: 'cancelled',
    paused: 'paused',
  };

  return statusMap[stripeStatus] || 'active';
}

/**
 * Example usage function showing how to use these utilities
 */
export async function exampleUsage(subscriptionId: string) {
  // Retrieve subscription from Stripe
  const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ['items.data.price'],
  });

  // Get period information
  const period = getSubscriptionPeriod(subscription);
  console.log('Subscription Period:', period);
  // Output: { interval: 'day', intervalCount: 15, intervalDays: 15, displayText: 'Every 15 days' }

  // Check specific periods
  const is15Days = isEvery15Days(subscription);
  const is30Days = isEvery30Days(subscription);
  console.log('Is 15 days:', is15Days);
  console.log('Is 30 days:', is30Days);

  // Get display text
  const displayText = formatSubscriptionPeriod(subscription);
  console.log('Display text:', displayText);
  // Output: "Every 15 days"

  // Get next billing info
  const nextBilling = getNextBillingDate(subscription);
  const daysUntil = getDaysUntilNextBilling(subscription);
  console.log('Next billing:', nextBilling);
  console.log('Days until next billing:', daysUntil);
}